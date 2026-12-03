<?php

namespace App\Http\Controllers;

use App\Models\Prescription;
use Illuminate\Http\Request;
use App\Http\Requests\StoreMedicationDoseRequest;
use App\Models\MedicationDoseLog;
use App\Models\PrescriptionItem;
use App\Services\PatientProfileService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class PatientMedicationDoseController extends Controller
{

    /*
    |--------------------------------------------------------------------------
    | GET - Confirmed Scheduled Doses for Selected Date
    |--------------------------------------------------------------------------
    |
    | Returns the authenticated patient's recorded scheduled
    | medication occasions for one Philippine calendar date.
    |
    | This does not generate medication times or prescribe doses.
    | It only reports existing patient confirmations.
    */

    public function scheduled(
        Request $request,
        PatientProfileService $patientProfileService
    ): JsonResponse {
        $user = $request->user();

        abort_unless(
            $user && $user->role === 'patient',
            403,
            'Patient access only.'
        );

        $patient = $patientProfileService->getProfile($user);

        abort_unless(
            $patient,
            404,
            'Patient profile not found.'
        );

        $data = $request->validate([
            'date' => [
                'required',
                'date_format:Y-m-d',
            ],
        ]);

        /*
        |--------------------------------------------------------------------------
        | Philippine Calendar Date Boundaries
        |--------------------------------------------------------------------------
        |
        | Convert the requested local day to UTC.
        | Use an inclusive start and exclusive end.
        */

        $dayStart = CarbonImmutable::parse(
            $data['date'] . ' 00:00:00',
            'Asia/Manila'
        );

        $startUtc = $dayStart
            ->utc()
            ->format('Y-m-d H:i:sP');

        $endUtc = $dayStart
            ->addDay()
            ->utc()
            ->format('Y-m-d H:i:sP');

        /*
        |--------------------------------------------------------------------------
        | Retrieve This Patient's Scheduled Confirmations
        |--------------------------------------------------------------------------
        */

        $doseLogs = MedicationDoseLog::query()
            ->where('patient_id', $patient->id)
            ->whereNotNull('scheduled_for')
            ->where('scheduled_for', '>=', $startUtc)
            ->where('scheduled_for', '<', $endUtc)
            ->whereHas(
                'prescriptionItem.prescription.consultation.queueEntry.appointment',
                fn (Builder $query) => $query->where(
                    'patient_id',
                    $patient->id
                )
            )
            ->orderBy('scheduled_for')
            ->get();

        $scheduledDoses = $doseLogs->map(
            function (MedicationDoseLog $doseLog) {
                return [
                    'id' => $doseLog->id,
                    'prescription_item_id' =>
                        $doseLog->prescription_item_id,
                    'scheduled_for' =>
                        $doseLog->scheduled_for
                            ?->toIso8601String(),
                    'taken_at' =>
                        $doseLog->taken_at
                            ?->toIso8601String(),
                ];
            }
        )->values();

        return response()->json([
            'date' => $data['date'],
            'scheduled_doses' => $scheduledDoses,
        ])->header(
            'Cache-Control',
            'private, no-store'
        );
    }


public function index(
    Request $request,
    PatientProfileService $patientProfileService
): JsonResponse {
    $user = $request->user();

    abort_unless(
        $user && $user->role === 'patient',
        403,
        'Patient access only.'
    );

    $patient = $patientProfileService->getProfile($user);

    abort_unless(
        $patient,
        404,
        'Patient profile not found.'
    );

    // Retrieve only this patient's recorded doses.
    // Also verify that each medication's consultation
    // belongs to the authenticated patient.
    $doseLogs = MedicationDoseLog::query()
        ->where('patient_id', $patient->id)
        ->whereHas(
            'prescriptionItem.prescription.consultation.queueEntry.appointment',
            fn (Builder $query) => $query->where(
                'patient_id',
                $patient->id
            )
        )
        ->with([
            'prescriptionItem:id,prescription_id,medicine,strength,dosage',
        ])
        ->orderByDesc('taken_at')
        ->orderByDesc('id')
        ->paginate(10);

    // Return only information appropriate for
    // the patient's medication history.
    $doseLogs->through(function (MedicationDoseLog $doseLog) {
        $item = $doseLog->prescriptionItem;

        return [
            'id' => $doseLog->id,
            'prescription_item_id' =>
                $doseLog->prescription_item_id,
            'medicine' => $item?->medicine,
            'strength' => $item?->strength,
            'dosage' => $item?->dosage,
            'taken_at' =>
                $doseLog->taken_at?->toIso8601String(),
            'scheduled_for' =>
                $doseLog->scheduled_for?->toIso8601String(),
            'recorded_at' =>
                $doseLog->created_at?->toIso8601String(),
        ];
    });

    return response()->json([
        'dose_logs' => $doseLogs,
    ])->header(
        'Cache-Control',
        'private, no-store'
    );
}

    public function store(
        StoreMedicationDoseRequest $request,
        PatientProfileService $patientProfileService
    ): JsonResponse {
        $user = $request->user();

        abort_unless(
            $user && $user->role === 'patient',
            403,
            'Patient access only.'
        );

        $patient = $patientProfileService->getProfile($user);

        abort_unless(
            $patient,
            404,
            'Patient profile not found.'
        );

        $data = $request->validated();

        // The prescription item must belong to this patient,
        // be issued, and follow a completed consultation.
        $item = PrescriptionItem::query()
            ->whereKey($data['prescription_item_id'])
            ->whereHas(
                'prescription',
                function (Builder $query) use ($patient) {
                    $query
                        ->where('status', 'issued')
                        ->whereNotNull('issued_at')
                        ->whereHas(
                            'consultation',
                            function (Builder $consultationQuery) use ($patient) {
                                $consultationQuery
                                    ->where('status', 'completed')
                                    ->whereHas(
                                        'queueEntry.appointment',
                                        fn (Builder $appointmentQuery) =>
                                            $appointmentQuery->where(
                                                'patient_id',
                                                $patient->id
                                            )
                                    );
                            }
                        );
                }
            )
            ->with('prescription')
            ->firstOrFail();

        // This time is reported by the patient, not verified
        // by CURA as an observed medication administration.

        $takenAt = CarbonImmutable::parse(
            $data['taken_at']
        )
            ->utc()
            ->startOfSecond();


        $issuedAt = CarbonImmutable::parse(
            $item->prescription->issued_at
        );

/*
|--------------------------------------------------------------------------
| Verify Doctor-Prescribed Fixed Medication Schedule
|--------------------------------------------------------------------------
|
| CURA follows the exact administration times specified
| by the doctor. The patient selects the prescribed occasion.
|
| The server verifies the selected date and time before
| recording the medication confirmation.
*/

$scheduledFor = null;

/*
|--------------------------------------------------------------------------
| Require a Prescribed Occasion for Fixed Schedules
|--------------------------------------------------------------------------
|
| Fixed scheduled medication confirmations must identify
| the doctor's exact prescribed date and time.
|
| Without this information, duplicate confirmations
| could bypass the scheduled-dose unique constraint.
|
| PRN medication is handled separately.
*/

if (
    $item->schedule_type === 'fixed' &&
    !(bool) $item->as_needed &&
    (
        !array_key_exists('schedule_date', $data) ||
        !array_key_exists('schedule_time', $data)
    )
) {
    throw ValidationException::withMessages([
        'schedule_date' =>
            'Select the date of the doctor-prescribed medication occasion.',

        'schedule_time' =>
            'Select the time specified in the doctor-prescribed schedule.',
    ]);
}


if (array_key_exists('schedule_date', $data)) {

    // This first implementation handles fixed-time schedules.
    if (
        $item->schedule_type !== 'fixed' ||
        (bool) $item->as_needed
    ) {
        throw ValidationException::withMessages([
            'schedule_time' =>
                'This medication does not have a fixed scheduled occasion.',
        ]);
    }

    // Get the administration times entered by the doctor.
    $doctorTimes = $item->administration_times ?? [];

    // Check whether the selected time is prescribed.
    if (
        !is_array($doctorTimes) ||
        !in_array(
            $data['schedule_time'],
            $doctorTimes,
            true
        )
    ) {
        throw ValidationException::withMessages([
            'schedule_time' =>
                'The selected time is not part of the doctor-prescribed schedule.',
        ]);
    }

    // Interpret the prescribed date and clock time in
    // the Philippine timezone.
    $scheduledFor = CarbonImmutable::parse(
        $data['schedule_date'] . ' ' .
        $data['schedule_time'] . ':00',
        'Asia/Manila'
    );

    // Do not confirm an occasion before the prescription
    // was issued or more than five minutes in the future.
    if (
        $scheduledFor->lessThan($issuedAt) ||
        $scheduledFor->greaterThan(now()->addMinutes(5))
    ) {
        throw ValidationException::withMessages([
            'schedule_date' =>
                'The selected scheduled occasion is outside the allowed confirmation period.',
        ]);
    }
}



        // Allow five minutes for device clock differences.
        // Do not accept doses before prescription issuance.
        if (
            $takenAt->greaterThan(now()->addMinutes(5)) ||
            $takenAt->lessThan($issuedAt)
        ) {
            throw ValidationException::withMessages([
                'taken_at' =>
                    'The reported time must be after prescription issuance and cannot be in the future.',
            ]);
        }

        // Recognize retries using the same request identifier.
        $existing = MedicationDoseLog::query()
            ->where('request_id', $data['request_id'])
            ->first();

        if ($existing) {
            return $this->handleExisting(
                $existing,
                $patient->id,
                $item->id,
                $takenAt,
                $scheduledFor
            );
        }

        try {
            // Ownership and recording account are assigned
            // by the server, never by the mobile client.
            $doseLog = MedicationDoseLog::create([
                'patient_id' => $patient->id,
                'prescription_item_id' => $item->id,
                'recorded_by_user_id' => $user->id,
                'taken_at' => $takenAt,
                'scheduled_for' => $scheduledFor,
                'request_id' => $data['request_id'],
            ]);
            } catch (UniqueConstraintViolationException $exception) {

                /*
                |--------------------------------------------------------------------------
                | Handle Duplicate Request UUID
                |--------------------------------------------------------------------------
                |
                | Preserve the existing retry protection.
                */

                $existing = MedicationDoseLog::query()
                    ->where('request_id', $data['request_id'])
                    ->first();

                if ($existing) {
                    return $this->handleExisting(
                        $existing,
                        $patient->id,
                        $item->id,
                        $takenAt,
                        $scheduledFor
                    );
                }

                /*
                |--------------------------------------------------------------------------
                | Handle Duplicate Doctor-Prescribed Occasion
                |--------------------------------------------------------------------------
                |
                | The database unique index prevents two normal
                | confirmations for the same scheduled occurrence.
                |
                | Return HTTP 409 instead of HTTP 500.
                */

                $errorMessage = $exception->getMessage();

                $isScheduledSlotConflict =
                    $scheduledFor !== null &&
                    (
                        str_contains(
                            $errorMessage,
                            'med_dose_item_slot_unique'
                        ) ||
                        str_contains(
                            $errorMessage,
                            'medication_dose_logs.prescription_item_id, medication_dose_logs.scheduled_for'
                        )
                    );

                if ($isScheduledSlotConflict) {
                    return response()->json([
                        'message' =>
                            'This scheduled medication occasion has already been recorded.',
                    ], 409)->header(
                        'Cache-Control',
                        'private, no-store'
                    );
                }

                // Do not hide other database errors.
                throw $exception;
            }
        return $this->doseResponse($doseLog, 201);
    }

    private function handleExisting(
        MedicationDoseLog $existing,
        int $patientId,
        int $prescriptionItemId,
        CarbonImmutable $takenAt,
        ?CarbonImmutable $scheduledFor
    ): JsonResponse {

        // Read the database timestamp before Laravel's
        // application-timezone date casting.
        //
        // CURA stores the reported timestamp in UTC.
        // SQLite returns it without a timezone, while
        // PostgreSQL may return an explicit offset.
        $storedTakenAt = $existing->getRawOriginal('taken_at');

        $sameTime = $storedTakenAt !== null &&
            CarbonImmutable::parse(
                (string) $storedTakenAt,
                'UTC'
            )->utc()->equalTo($takenAt);

        $storedScheduledFor = $existing->getRawOriginal('scheduled_for');

        $sameScheduledFor = $storedScheduledFor === null
            ? $scheduledFor === null
            : $scheduledFor !== null &&
                CarbonImmutable::parse(
                    (string) $storedScheduledFor,
                    'UTC'
                )->utc()->equalTo($scheduledFor->utc());

        $sameConfirmation =
            (int) $existing->patient_id === $patientId &&
            (int) $existing->prescription_item_id === $prescriptionItemId &&
            $sameTime &&
            $sameScheduledFor;

        if (!$sameConfirmation) {
            return response()->json([
                'message' =>
                    'This confirmation identifier has already been used.',
            ], 409)->header(
                'Cache-Control',
                'private, no-store'
            );
        }

        // Safe retry: return the existing record.
        return $this->doseResponse($existing, 200);
    }

    private function doseResponse(
        MedicationDoseLog $doseLog,
        int $status
    ): JsonResponse {
        return response()->json([
            'message' => 'Patient-reported dose recorded.',
            'dose_log' => [
                'id' => $doseLog->id,
                'prescription_item_id' =>
                    $doseLog->prescription_item_id,
                'taken_at' =>
                    $doseLog->taken_at?->toIso8601String(),
                'scheduled_for' =>
                    $doseLog->scheduled_for?->toIso8601String(),
                'recorded_at' =>
                    $doseLog->created_at?->toIso8601String(),
            ],
        ], $status)->header(
            'Cache-Control',
            'private, no-store'
        );
    }

public function monthly(
    Request $request,
    PatientProfileService $patientProfileService
): JsonResponse {
    $user = $request->user();

    abort_unless(
        $user && $user->role === 'patient',
        403,
        'Patient access only.'
    );

    $patient = $patientProfileService->getProfile($user);

    abort_unless(
        $patient,
        404,
        'Patient profile not found.'
    );
        $data = $request->validate([
            'month' => [
                'required',
                'regex:/^\d{4}-(0[1-9]|1[0-2])$/',
            ],
            'prescription_id' => [
                'required',
                'integer',
                'min:1',
            ],
            'prescription_item_id' => [
                'sometimes',
                'required',
                'integer',
                'min:1',
            ],
        ]);
    // Verify that this issued prescription actually
    // belongs to the authenticated patient.
    $prescription = Prescription::query()
        ->whereKey($data['prescription_id'])
        ->where('status', 'issued')
        ->whereNotNull('issued_at')
        ->whereHas(
            'consultation',
            function (Builder $query) use ($patient) {
                $query
                    ->where('status', 'completed')
                    ->whereHas(
                        'queueEntry.appointment',
                        fn (Builder $appointmentQuery) =>
                            $appointmentQuery->where(
                                'patient_id',
                                $patient->id
                            )
                    );
            }
        )
        ->firstOrFail();

    // Retrieve patient-reported confirmations belonging
    // only to this patient's selected prescription.
    //
    // Only scheduled confirmations have a scheduled_for
    // date. PRN/unscheduled records are excluded.

$logsQuery = MedicationDoseLog::query()
    ->where('patient_id', $patient->id)
    ->whereHas(
        'prescriptionItem',
        fn (Builder $query) =>
            $query->where(
                'prescription_id',
                $prescription->id
            )
    )
    ->whereNotNull('scheduled_for');

// Filter by an individual medication when requested.
if (isset($data['prescription_item_id'])) {

    // Ensure the medication belongs to this prescription.
    $medication = PrescriptionItem::query()
        ->where('prescription_id', $prescription->id)
        ->findOrFail($data['prescription_item_id']);

    $logsQuery->where(
        'prescription_item_id',
        $medication->id
    );
}

$logs = $logsQuery->get(['scheduled_for']);
    // Group confirmations by Philippine calendar date.
    $days = $logs
        ->map(
            fn (MedicationDoseLog $log) =>
                $log->scheduled_for
                    ?->setTimezone('Asia/Manila')
                    ->format('Y-m-d')
        )
        ->filter(
            fn ($date) =>
                is_string($date) &&
                str_starts_with(
                    $date,
                    $data['month'] . '-'
                )
        )
        ->countBy()
        ->sortKeys()
        ->map(
            fn ($count, $date) => [
                'date' => $date,
                'confirmed_count' => $count,
            ]
        )
        ->values()
        ->all();

    return response()->json([
        'month' => $data['month'],
        'prescription_id' => $prescription->id,
        'days' => $days,
    ])->header(
        'Cache-Control',
        'private, no-store'
    );
}

}
