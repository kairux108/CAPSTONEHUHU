<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Consultation;
use App\Models\QueueEntry;
use App\Services\AppointmentService;
use App\Services\QueueService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;


class ConsultationController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | Verify Doctor and Assigned Queue Entry
    |--------------------------------------------------------------------------
    */

    private function assignedEntry(
        Request $request,
        QueueEntry $queueEntry,
        bool $lock = false
    ): QueueEntry {
        $doctor = $request->user();

        abort_unless(
            $doctor && strtolower((string) $doctor->role) === 'doctor',
            403
        );

        $query = QueueEntry::query()
            ->whereKey($queueEntry->id)
            ->where('doctor_id', $doctor->id)
            ->whereDate(
                'queue_date',
                now('Asia/Manila')->toDateString()
            )
            ->whereHas('appointment', function ($query) use ($doctor) {
                $query->where('doctor_id', $doctor->id);
            });

        if ($lock) {
            $query->lockForUpdate();
        }

        return $query->firstOrFail();
    }

    /*
    |--------------------------------------------------------------------------
    | GET - Load Saved Consultation
    |--------------------------------------------------------------------------
    */

    public function show(
        Request $request,
        QueueEntry $queueEntry
    ): JsonResponse {
        $entry = $this->assignedEntry($request, $queueEntry);

        $consultation = Consultation::query()
            ->with([
                'diagnosis',
                'prescription.items',
                'prescription.issuingDoctor:id,name',
            ])
            ->where('queue_entry_id', $entry->id)
            ->first();

        return response()->json([
            'queue_entry_id' => $entry->id,
            'consultation' => $consultation,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | PUT - Save Consultation Draft
    |--------------------------------------------------------------------------
    */

    public function saveDraft(
        Request $request,
        QueueEntry $queueEntry
    ): JsonResponse {
        $result = DB::transaction(function () use (
            $request,
            $queueEntry
        ) {
            $entry = $this->assignedEntry(
                $request,
                $queueEntry,
                true
            );

            abort_unless(
                in_array(
                    $entry->status,
                    ['called', 'in_consultation'],
                    true
                ),
                409,
                'The queue entry is not eligible for drafting.'
            );

            $data = $request->validate([
                'subjective' => [
                    'sometimes', 'nullable', 'string', 'max:20000',
                ],
                'objective' => [
                    'sometimes', 'nullable', 'string', 'max:20000',
                ],
                'assessment' => [
                    'sometimes', 'nullable', 'string', 'max:20000',
                ],
                'plan' => [
                    'sometimes', 'nullable', 'string', 'max:20000',
                ],

                'care_instructions' => [
                    'sometimes', 'nullable', 'string', 'max:20000',
                ],
                'follow_up_instructions' => [
                    'sometimes', 'nullable', 'string', 'max:20000',
                ],

                'diagnosis' => [
                    'sometimes', 'nullable', 'array:name,notes,reviewed',
                ],
                'diagnosis.name' => [
                    'nullable', 'string', 'max:255',
                ],
                'diagnosis.notes' => [
                    'nullable', 'string', 'max:10000',
                ],
                'diagnosis.reviewed' => [
                    'sometimes', 'boolean',
                ],

                'prescription_items' => [
                    'sometimes', 'array', 'list', 'max:20',
                ],
                'prescription_items.*' => [
                    'array:medicine,strength,dosage,frequency,duration_days,duration,instructions,schedule_type,as_needed,administration_times,interval_hours,interval_scope,meal_relation,timing_instructions',
                ],
                'prescription_items.*.medicine' => [
                    'required', 'string', 'max:255',
                ],
                'prescription_items.*.strength' => [
                    'nullable', 'string', 'max:255',
                ],
                'prescription_items.*.dosage' => [
                    'nullable', 'string', 'max:255',
                ],
                'prescription_items.*.frequency' => [
                    'nullable', 'string', 'max:255',
                ],
                'prescription_items.*.duration_days' => [
                    'nullable', 'integer', 'min:1', 'max:3650',
                ],
                'prescription_items.*.duration' => [
                    'nullable', 'string', 'max:255',
                ],
                'prescription_items.*.instructions' => [
                    'nullable', 'string', 'max:10000',
                ],


                /*
                |--------------------------------------------------------------------------
                | Flexible Medication Scheduling
                |--------------------------------------------------------------------------
                |
                | PRN use is independent of the primary schedule type.
                | Existing prescription drafts may omit these fields.
                |
                */

                // Primary schedule type
                'prescription_items.*.schedule_type' => [
                    'nullable',
                    'in:fixed,interval,meal,custom',
                ],

                // As-needed medication (PRN)
                'prescription_items.*.as_needed' => [
                    'sometimes',
                    'boolean',
                ],

                // Fixed administration times

                'prescription_items.*.administration_times' => [
                    'required_if:prescription_items.*.schedule_type,fixed',
                    'prohibited_unless:prescription_items.*.schedule_type,fixed',
                    'nullable',
                    'array',
                    'list',
                    'min:1',
                    'max:12',
                ],



                'prescription_items.*.administration_times.*' => [
                    'required',
                    'date_format:H:i',

                    // Reject duplicate times only within the same medication.
                    // Different medications may share the same prescribed time.
                    function ($attribute, $value, $fail) {
                        if (!preg_match(
                            '/^prescription_items\.(\d+)\.administration_times\.(\d+)$/',
                            $attribute,
                            $matches
                        )) {
                            return;
                        }

                        $medicationIndex = (int) $matches[1];
                        $timeIndex = (int) $matches[2];

                        $times = request()->input(
                            "prescription_items.{$medicationIndex}.administration_times",
                            []
                        );

                        if (!is_array($times) || !array_is_list($times)) {
                            return;
                        }

                        // Only compare with earlier times of THIS medication.
                        $previousTimes = array_slice($times, 0, $timeIndex);

                        if (in_array($value, $previousTimes, true)) {
                            $fail(
                                'Duplicate administration times are not allowed within the same medication.'
                            );
                        }
                    },
                ],
                // Hourly interval

                'prescription_items.*.interval_hours' => [
                    'required_if:prescription_items.*.schedule_type,interval',
                    'prohibited_unless:prescription_items.*.schedule_type,interval',
                    'nullable',
                    'integer',
                    'min:1',
                    'max:168',
                ],

                // Interval context

                'prescription_items.*.interval_scope' => [
                    'required_if:prescription_items.*.schedule_type,interval',
                    'prohibited_unless:prescription_items.*.schedule_type,interval',
                    'nullable',
                    'in:around_clock,while_awake',
                ],


                // Relationship to meals
                'prescription_items.*.meal_relation' => [
                    'required_if:prescription_items.*.schedule_type,meal',
                    'nullable',
                    'in:before,with,after',
                ],

                // Additional doctor-provided instructions
                'prescription_items.*.timing_instructions' => [
                    'required_if:prescription_items.*.schedule_type,custom',
                    'nullable',
                    'string',
                    'max:10000',
                ],

            ]);

                /*
                |--------------------------------------------------------------------------
                | Prevent PRN and Recurring Interval Conflicts
                |--------------------------------------------------------------------------
                |
                | PRN medication is taken only when needed.
                | An interval schedule represents recurring doses.
                |
                | Minimum intervals for PRN medication must be represented
                | separately from recurring medication schedules.
                */

            foreach (($data['prescription_items'] ?? []) as $index => $item) {
                $asNeeded = (bool) ($item['as_needed'] ?? false);
                $scheduleType = $item['schedule_type'] ?? null;

                /*
                |--------------------------------------------------------------------------
                | Reject Ambiguous Numeric-Only Frequency
                |--------------------------------------------------------------------------
                |
                | A value such as "3" does not explain whether
                | the doctor means three times daily, every
                | three hours, or another instruction.
                |
                | CURA must not interpret this automatically.
                */


            $frequency = trim((string) ($item['frequency'] ?? ''));

            if (
                $frequency !== '' &&
                preg_match('/^[0-9]+$/D', $frequency) === 1
            ) {
                /*
                |--------------------------------------------------------------------------
                | Flexible Doctor-Defined Numeric Frequency
                |--------------------------------------------------------------------------
                |
                | A numeric frequency is accepted only when the doctor
                | specifies a fixed schedule with the same number of
                | administration times.
                |
                | CURA does not generate or modify medication times.
                */

                $isFixedSchedule = $scheduleType === 'fixed';

                $administrationTimes =
                    $item['administration_times'] ?? [];

                $hasExplicitTimes =
                    $isFixedSchedule &&
                    is_array($administrationTimes) &&
                    count($administrationTimes) > 0;

                $frequencyMatches =
                    $hasExplicitTimes &&
                    (int) $frequency === count($administrationTimes);

                if (!$frequencyMatches) {
                    throw ValidationException::withMessages([
                        "prescription_items.{$index}.frequency" =>
                            'Numeric frequency must match the number of doctor-specified fixed administration times. Otherwise, clarify the frequency.',
                    ]);
                }
            }


                /*
                |--------------------------------------------------------------------------
                | Prevent PRN and Recurring Interval Conflict
                |--------------------------------------------------------------------------
                */

                if ($asNeeded && $scheduleType === 'interval') {
                    throw ValidationException::withMessages([
                        "prescription_items.{$index}.schedule_type" =>
                            'As-needed (PRN) medication cannot use a recurring interval schedule.',
                    ]);
                }

                /*
                |--------------------------------------------------------------------------
                | Detect Explicit Daily Frequency / Interval Conflicts
                |--------------------------------------------------------------------------
                |
                | Only compare clearly stated "N times daily" instructions
                | with around-the-clock intervals.
                |
                | CURA does not calculate or prescribe a replacement schedule.
                | The doctor must clarify conflicting instructions.
                */

                $frequency = trim((string) ($item['frequency'] ?? ''));

                if (
                    $scheduleType === 'interval' &&
                    ($item['interval_scope'] ?? null) === 'around_clock' &&
                    preg_match(
                        '/^([1-9][0-9]*)\s+times?\s+(?:daily|per\s+day|a\s+day)$/i',
                        $frequency,
                        $matches
                    ) === 1
                ) {
                    $timesPerDay = (int) $matches[1];
                    $intervalHours = (int) ($item['interval_hours'] ?? 0);

                    if (
                        $intervalHours > 0 &&
                        $timesPerDay * $intervalHours !== 24
                    ) {
                        throw ValidationException::withMessages([
                            "prescription_items.{$index}.frequency" =>
                                'The daily frequency conflicts with the around-the-clock interval. Please clarify the prescription schedule.',
                        ]);
                    }
                }

            }

            $consultation = Consultation::query()
                ->where('queue_entry_id', $entry->id)
                ->first();

            if (!$consultation) {
                $consultation = new Consultation();
                $consultation->queue_entry_id = $entry->id;
                $consultation->doctor_id = $request->user()->id;
                $consultation->status = 'draft';
            } else {
                abort_unless(
                    (int) $consultation->doctor_id ===
                    (int) $request->user()->id,
                    403
                );

                abort_unless(
                    $consultation->status === 'draft',
                    409,
                    'This consultation is no longer a draft.'
                );

                abort_if(
                    $consultation->prescription &&
                    $consultation->prescription->status !== 'draft',
                    409,
                    'An issued prescription cannot be edited as a draft.'
                );
            }

            $consultation->fill(
                Arr::only($data, [
                    'subjective',
                    'objective',
                    'assessment',
                    'plan',
                    'care_instructions',
                    'follow_up_instructions',
                ])
            );


            $consultation->save();

            /*
            |--------------------------------------------------------------
            | Save Diagnosis
            |--------------------------------------------------------------
            */

            if (array_key_exists('diagnosis', $data)) {
                $diagnosis = $data['diagnosis'] ?? [];

                $name = trim($diagnosis['name'] ?? '');
                $notes = trim($diagnosis['notes'] ?? '');

                if ($name === '') {
                    if (
                        $notes !== '' ||
                        ($diagnosis['reviewed'] ?? false)
                    ) {
                        throw ValidationException::withMessages([
                            'diagnosis.name' =>
                                'Enter a diagnosis name before saving its details.',
                        ]);
                    }

                    $consultation->diagnosis()->delete();
                } else {
                    $consultation->diagnosis()->updateOrCreate(
                        [],
                        [
                            'name' => $name,
                            'notes' => $diagnosis['notes'] ?? null,
                            'reviewed' => $diagnosis['reviewed'] ?? false,
                        ]
                    );
                }
            }

            /*
            |--------------------------------------------------------------
            | Save Prescription Draft Items
            |--------------------------------------------------------------
            */

            if (array_key_exists('prescription_items', $data)) {
                $items = $data['prescription_items'];

                $prescription = $consultation->prescription;

                if (!$prescription && count($items) > 0) {
                    $prescription = $consultation
                        ->prescription()
                        ->create([
                            'status' => 'draft',
                        ]);
                }

                if ($prescription) {
                    abort_unless(
                        $prescription->status === 'draft',
                        409,
                        'Cannot modify an issued prescription.'
                    );

                    // Replace draft items atomically.
                    $prescription->items()->delete();

                    if (count($items) > 0) {
                        $prescription->items()->createMany($items);
                    }
                }
            }

            return $consultation->load([
                'diagnosis',
                'prescription.items',
                'prescription.issuingDoctor:id,name',
            ]);
        });

        return response()->json([
            'message' => 'Consultation draft saved successfully.',
            'consultation' => $result,
        ]);
    }


/*
|--------------------------------------------------------------------------
| POST - Complete Consultation and Queue
|--------------------------------------------------------------------------
*/

public function complete(
    Request $request,
    QueueEntry $queueEntry,
    QueueService $queueService,
    AppointmentService $appointmentService
): JsonResponse {

    // Require explicit confirmation from the doctor.
    $request->validate([
        'confirm_completion' => ['required', 'accepted'],
    ]);

    $result = DB::transaction(function () use (
         $request,
    $queueEntry,
    $queueService,
    $appointmentService
    ) {

        /*
        |--------------------------------------------------------------------------
        | Verify Assigned Doctor and Lock Queue Entry
        |--------------------------------------------------------------------------
        */

        $entry = $this->assignedEntry(
            $request,
            $queueEntry,
            true
        );

        // The patient must already be in consultation.
        abort_unless(
            $entry->status === 'in_consultation',
            409,
            'The patient must be in consultation before completion.'
        );

        /*
        |--------------------------------------------------------------------------
        | Retrieve and Lock Consultation
        |--------------------------------------------------------------------------
        */

        $consultation = Consultation::query()
            ->where('queue_entry_id', $entry->id)
            ->lockForUpdate()
            ->firstOrFail();

        /*
        |--------------------------------------------------------------------------
        | Verify Consultation Ownership
        |--------------------------------------------------------------------------
        */

        abort_unless(
            (int) $consultation->doctor_id ===
            (int) $request->user()->id,
            403
        );

        /*
        |--------------------------------------------------------------------------
        | Only Draft Consultations Can Be Completed
        |--------------------------------------------------------------------------
        */

        abort_unless(
            $consultation->status === 'draft',
            409,
            'This consultation is no longer a draft.'
        );

        /*
        |--------------------------------------------------------------------------
        | Require Complete SOAP Notes
        |--------------------------------------------------------------------------
        */

        foreach (
            ['subjective', 'objective', 'assessment', 'plan']
            as $field
        ) {
            if (
                trim((string) $consultation->{$field}) === ''
            ) {
                throw ValidationException::withMessages([
                    $field =>
                        'Complete this SOAP field before finalizing.',
                ]);
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Require Reviewed Diagnosis
        |--------------------------------------------------------------------------
        */

        $diagnosis = $consultation->diagnosis;

        if (
            !$diagnosis ||
            trim((string) $diagnosis->name) === '' ||
            !(bool) $diagnosis->reviewed
        ) {
            throw ValidationException::withMessages([
                'diagnosis' =>
                    'A reviewed diagnosis is required before completion.',
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Complete Consultation
        |--------------------------------------------------------------------------
        */

        $consultation->status = 'completed';
        $consultation->completed_at = now('Asia/Manila');

        $consultation->save();

        /*
        |--------------------------------------------------------------------------
        | Complete Patient Queue
        |--------------------------------------------------------------------------
        |
        | Reuse the existing QueueService.
        | Both operations share the database transaction.
        |
        */

        $updatedQueue = $queueService->update(
            $entry,
            ['status' => 'completed']


        );
        $appointment = Appointment::query()
            ->whereKey($entry->appointment_id)
            ->lockForUpdate()
            ->firstOrFail();

        $updatedAppointment = $appointmentService->complete(
            $appointment
        );



/*
|--------------------------------------------------------------------------
| Return Updated Records
|--------------------------------------------------------------------------
*/

        return [
            'consultation' => $consultation->load([
                'diagnosis',
                'prescription.items',
                'prescription.issuingDoctor:id,name',
            ]),
            'queue_entry' => $updatedQueue,
            'appointment' => $updatedAppointment,
        ];
    });

    /*
    |--------------------------------------------------------------------------
    | Return JSON Response
    |--------------------------------------------------------------------------
    */

    return response()->json([
        'message' => 'Consultation, queue, and appointment completed successfully.',
        'consultation' => $result['consultation'],
        'queue_entry' => $result['queue_entry'],
        'appointment' => $result['appointment'],
    ]);
}


/*
|--------------------------------------------------------------------------
| POST - Start Doctor Consultation
|--------------------------------------------------------------------------
*/

public function start(
    Request $request,
    QueueEntry $queueEntry,
    QueueService $queueService
): JsonResponse {
    $entry = DB::transaction(function () use (
        $request,
        $queueEntry,
        $queueService
    ) {
        // Verify the assigned doctor and lock the queue entry.
        $entry = $this->assignedEntry(
            $request,
            $queueEntry,
            true
        );

        // A consultation must be called before it can start.
        abort_unless(
            $entry->status === 'called',
            409,
            'Only called patients can begin consultation.'
        );

        // Prevent reopening an already completed consultation.
        $alreadyCompleted = Consultation::query()
            ->where('queue_entry_id', $entry->id)
            ->where('status', 'completed')
            ->exists();

        abort_if(
            $alreadyCompleted,
            409,
            'A completed consultation cannot be restarted.'
        );

        // Reuse the existing queue transition rules.
        return $queueService->update(
            $entry,
            ['status' => 'in_consultation']
        );
    });

    return response()->json([
        'message' => 'Consultation started successfully.',
        'queue_entry' => $entry,
    ]);
}



}
