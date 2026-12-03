<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Consultation;
use App\Models\MedicationDoseLog;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\QueueEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PatientMedicationDoseApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Never run these tests against development PostgreSQL.
        $this->assertSame('sqlite', config('database.default'));
        $this->assertSame(
            ':memory:',
            config('database.connections.sqlite.database')
        );
    }

    public function test_unauthenticated_user_cannot_record_dose(): void
    {
        $this->postJson('/api/patient/medication-doses', [
            'prescription_item_id' => 1,
            'request_id' => (string) Str::uuid(),
            'taken_at' => now()->toIso8601String(),
        ])->assertUnauthorized();
    }

    public function test_patient_can_record_own_issued_medication(): void
    {
        $fixture = $this->createIssuedMedication();

        Sanctum::actingAs($fixture['user']);

        $requestId = (string) Str::uuid();

        $response = $this->postJson(
            '/api/patient/medication-doses',
            [
                'prescription_item_id' => $fixture['item']->id,
                'request_id' => $requestId,
                'taken_at' => now()->toIso8601String(),
            ]
        );

        $response
            ->assertCreated()
            ->assertJsonPath(
                'dose_log.prescription_item_id',
                $fixture['item']->id
            );

        $this->assertDatabaseHas('medication_dose_logs', [
            'patient_id' => $fixture['patient']->id,
            'prescription_item_id' => $fixture['item']->id,
            'recorded_by_user_id' => $fixture['user']->id,
            'request_id' => $requestId,
        ]);
    }

    public function test_patient_cannot_record_another_patients_dose(): void
    {
        $fixture = $this->createIssuedMedication();

        $otherUser = User::factory()->create([
            'role' => 'patient',
            'status' => 'active',
        ]);

        $this->createPatient($otherUser);

        Sanctum::actingAs($otherUser);

        $this->postJson(
            '/api/patient/medication-doses',
            [
                'prescription_item_id' => $fixture['item']->id,
                'request_id' => (string) Str::uuid(),
                'taken_at' => now()->toIso8601String(),
            ]
        )->assertNotFound();

        $this->assertDatabaseCount('medication_dose_logs', 0);
    }

    public function test_retry_does_not_create_duplicate_record(): void
    {
        $fixture = $this->createIssuedMedication();

        Sanctum::actingAs($fixture['user']);

        $payload = [
            'prescription_item_id' => $fixture['item']->id,
            'request_id' => (string) Str::uuid(),
            'taken_at' => now()->toIso8601String(),
        ];

        $first = $this->postJson(
            '/api/patient/medication-doses',
            $payload
        );

        $first->assertCreated();

        $second = $this->postJson(
            '/api/patient/medication-doses',
            $payload
        );

        $second
            ->assertOk()
            ->assertJsonPath(
                'dose_log.id',
                $first->json('dose_log.id')
            );

        $this->assertDatabaseCount('medication_dose_logs', 1);
    }

public function test_same_request_id_with_different_time_is_rejected(): void
{
    $fixture = $this->createIssuedMedication();

    Sanctum::actingAs($fixture['user']);

    $requestId = (string) Str::uuid();

    $payload = [
        'prescription_item_id' => $fixture['item']->id,
        'request_id' => $requestId,
        'taken_at' => now()->subMinutes(2)->toIso8601String(),
    ];

    // First confirmation should be accepted.
    $this->postJson(
        '/api/patient/medication-doses',
        $payload
    )->assertCreated();

    // Reuse the same UUID with a different timestamp.
    $this->postJson(
        '/api/patient/medication-doses',
        array_merge($payload, [
            'taken_at' => now()->subMinute()->toIso8601String(),
        ])
    )
        ->assertStatus(409)
        ->assertJsonPath(
            'message',
            'This confirmation identifier has already been used.'
        );

    // The original record must remain the only record.
    $this->assertDatabaseCount('medication_dose_logs', 1);

    $this->assertDatabaseHas('medication_dose_logs', [
        'patient_id' => $fixture['patient']->id,
        'prescription_item_id' => $fixture['item']->id,
        'request_id' => $requestId,
    ]);
}

public function test_patient_cannot_record_draft_prescription_dose(): void
{
    $fixture = $this->createIssuedMedication();

    // Change the existing prescription back to draft.
    $fixture['item']->prescription()->update([
        'status' => 'draft',
        'issued_at' => null,
    ]);

    Sanctum::actingAs($fixture['user']);

    $this->postJson('/api/patient/medication-doses', [
        'prescription_item_id' => $fixture['item']->id,
        'request_id' => (string) Str::uuid(),
        'taken_at' => now()->toIso8601String(),
    ])->assertNotFound();

    $this->assertDatabaseCount('medication_dose_logs', 0);
}

public function test_patient_cannot_record_dose_from_incomplete_consultation(): void
{
    $fixture = $this->createIssuedMedication();

    // Simulate an incomplete consultation.
    $prescription = $fixture['item']->prescription;

    $prescription->consultation()->update([
        'status' => 'draft',
        'completed_at' => null,
    ]);

    Sanctum::actingAs($fixture['user']);

    $this->postJson('/api/patient/medication-doses', [
        'prescription_item_id' => $fixture['item']->id,
        'request_id' => (string) Str::uuid(),
        'taken_at' => now()->toIso8601String(),
    ])->assertNotFound();

    $this->assertDatabaseCount('medication_dose_logs', 0);
}

public function test_non_patient_roles_cannot_record_medication_doses(): void
{
    $fixture = $this->createIssuedMedication();

    foreach (['doctor', 'staff', 'admin'] as $role) {
        $user = User::factory()->create([
            'role' => $role,
            'status' => 'active',
        ]);

        Sanctum::actingAs($user);

        $this->postJson('/api/patient/medication-doses', [
            'prescription_item_id' => $fixture['item']->id,
            'request_id' => (string) Str::uuid(),
            'taken_at' => now()->toIso8601String(),
        ])->assertForbidden();
    }

    $this->assertDatabaseCount('medication_dose_logs', 0);
}

public function test_patient_cannot_record_future_dose(): void
{
    $fixture = $this->createIssuedMedication();

    Sanctum::actingAs($fixture['user']);

    $this->postJson('/api/patient/medication-doses', [
        'prescription_item_id' => $fixture['item']->id,
        'request_id' => (string) Str::uuid(),
        'taken_at' => now()->addMinutes(10)->toIso8601String(),
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['taken_at']);

    $this->assertDatabaseCount('medication_dose_logs', 0);
}

public function test_patient_cannot_record_dose_before_prescription_issuance(): void
{
    $fixture = $this->createIssuedMedication();

    Sanctum::actingAs($fixture['user']);

    $this->postJson('/api/patient/medication-doses', [
        'prescription_item_id' => $fixture['item']->id,
        'request_id' => (string) Str::uuid(),
        'taken_at' => now()->subHours(2)->toIso8601String(),
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['taken_at']);

    $this->assertDatabaseCount('medication_dose_logs', 0);
}

public function test_patient_without_linked_profile_cannot_record_dose(): void
{
    $fixture = $this->createIssuedMedication();

    $userWithoutProfile = User::factory()->create([
        'role' => 'patient',
        'status' => 'active',
    ]);

    Sanctum::actingAs($userWithoutProfile);

    $this->postJson('/api/patient/medication-doses', [
        'prescription_item_id' => $fixture['item']->id,
        'request_id' => (string) Str::uuid(),
        'taken_at' => now()->toIso8601String(),
    ])->assertNotFound();

    $this->assertDatabaseCount('medication_dose_logs', 0);
}

public function test_patient_can_record_prn_medication_without_scheduled_time(): void
{
    $fixture = $this->createIssuedMedication();

    // Simulate a doctor-issued as-needed prescription.
    $fixture['item']->update([
        'as_needed' => true,
        'schedule_type' => 'custom',
        'administration_times' => null,
    ]);

    Sanctum::actingAs($fixture['user']);

    $this->postJson('/api/patient/medication-doses', [
        'prescription_item_id' => $fixture['item']->id,
        'request_id' => (string) Str::uuid(),
        'taken_at' => now()->toIso8601String(),
    ])
        ->assertCreated()
        ->assertJsonPath('dose_log.scheduled_for', null);

    $this->assertDatabaseCount('medication_dose_logs', 1);
}

public function test_unauthenticated_user_cannot_view_dose_history(): void
{
    $this->getJson('/api/patient/medication-doses')
        ->assertUnauthorized();
}

public function test_patient_can_view_only_own_dose_history(): void
{
    $own = $this->createIssuedMedication();
    $other = $this->createIssuedMedication();

    // First patient records a dose.
    Sanctum::actingAs($own['user']);

    $ownResponse = $this->postJson(
        '/api/patient/medication-doses',
        [
            'prescription_item_id' => $own['item']->id,
            'request_id' => (string) Str::uuid(),
            'taken_at' => now()->toIso8601String(),
        ]
    );

    $ownResponse->assertCreated();

    // Another patient records a separate dose.
    Sanctum::actingAs($other['user']);

    $this->postJson(
        '/api/patient/medication-doses',
        [
            'prescription_item_id' => $other['item']->id,
            'request_id' => (string) Str::uuid(),
            'taken_at' => now()->toIso8601String(),
        ]
    )->assertCreated();

    // The first patient must see only their own history.
    Sanctum::actingAs($own['user']);

    $this->getJson('/api/patient/medication-doses')
        ->assertOk()
        ->assertJsonCount(1, 'dose_logs.data')
        ->assertJsonPath(
            'dose_logs.data.0.id',
            $ownResponse->json('dose_log.id')
        )
        ->assertJsonPath(
            'dose_logs.data.0.prescription_item_id',
            $own['item']->id
        );

    // Two records exist, but the patient only received one.
    $this->assertDatabaseCount('medication_dose_logs', 2);
}

public function test_non_patient_roles_cannot_view_dose_history(): void
{
    foreach (['doctor', 'staff', 'admin'] as $role) {
        $user = User::factory()->create([
            'role' => $role,
            'status' => 'active',
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/patient/medication-doses')
            ->assertForbidden();
    }
}

public function test_patient_without_profile_cannot_view_dose_history(): void
{
    $user = User::factory()->create([
        'role' => 'patient',
        'status' => 'active',
    ]);

    Sanctum::actingAs($user);

    $this->getJson('/api/patient/medication-doses')
        ->assertNotFound();
}


public function test_patient_dose_history_is_paginated(): void
{
    $fixture = $this->createIssuedMedication();

    // Create 12 synthetic dose records to test pagination.
    // These are database test fixtures, not clinical records.
    $latestLog = null;

    for ($i = 0; $i < 12; $i++) {
        $latestLog = MedicationDoseLog::create([
            'patient_id' => $fixture['patient']->id,
            'prescription_item_id' => $fixture['item']->id,
            'recorded_by_user_id' => $fixture['user']->id,
            'taken_at' => now()->subMinutes(12 - $i),
            'scheduled_for' => null,
            'request_id' => (string) Str::uuid(),
        ]);
    }

    Sanctum::actingAs($fixture['user']);

    // First page: newest 10 records.
    $this->getJson('/api/patient/medication-doses?page=1')
        ->assertOk()
        ->assertJsonCount(10, 'dose_logs.data')
        ->assertJsonPath('dose_logs.total', 12)
        ->assertJsonPath('dose_logs.per_page', 10)
        ->assertJsonPath('dose_logs.current_page', 1)
        ->assertJsonPath(
            'dose_logs.data.0.id',
            $latestLog->id
        );

    // Second page: remaining 2 records.
    $this->getJson('/api/patient/medication-doses?page=2')
        ->assertOk()
        ->assertJsonCount(2, 'dose_logs.data')
        ->assertJsonPath('dose_logs.total', 12)
        ->assertJsonPath('dose_logs.current_page', 2);

    $this->assertDatabaseCount(
        'medication_dose_logs',
        12
    );
}

public function test_patient_can_submit_mobile_iso_timestamp(): void
{
    $fixture = $this->createIssuedMedication();

    Sanctum::actingAs($fixture['user']);

    // Match JavaScript new Date().toISOString():
    // YYYY-MM-DDTHH:mm:ss.sssZ
    $mobileTimestamp = now()
        ->utc()
        ->format('Y-m-d\TH:i:s.v\Z');

    $this->postJson('/api/patient/medication-doses', [
        'prescription_item_id' => $fixture['item']->id,
        'request_id' => (string) Str::uuid(),
        'taken_at' => $mobileTimestamp,
    ])
        ->assertCreated()
        ->assertJsonPath(
            'dose_log.prescription_item_id',
            $fixture['item']->id
        );

    $this->assertDatabaseCount('medication_dose_logs', 1);
}

public function test_patient_cannot_submit_malformed_timestamps(): void
{
    $fixture = $this->createIssuedMedication();

    Sanctum::actingAs($fixture['user']);

    $invalidTimestamps = [
        'not-a-date',
        '2026-11-21 08:30:00',
        '2026-11-21T08:30:00',
    ];

    foreach ($invalidTimestamps as $timestamp) {
        $this->postJson('/api/patient/medication-doses', [
            'prescription_item_id' => $fixture['item']->id,
            'request_id' => (string) Str::uuid(),
            'taken_at' => $timestamp,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['taken_at']);
    }

    // Invalid timestamps must never create dose records.
    $this->assertDatabaseCount('medication_dose_logs', 0);
}

public function test_mobile_timestamp_with_milliseconds_can_be_retried(): void
{
    $fixture = $this->createIssuedMedication();

    Sanctum::actingAs($fixture['user']);

    // Simulate a JavaScript timestamp with nonzero milliseconds.
    $mobileTimestamp = now()
        ->utc()
        ->subMinute()
        ->format('Y-m-d\TH:i:s') . '.487Z';

    $payload = [
        'prescription_item_id' => $fixture['item']->id,
        'request_id' => (string) Str::uuid(),
        'taken_at' => $mobileTimestamp,
    ];

    // First submission creates the record.
    $first = $this->postJson(
        '/api/patient/medication-doses',
        $payload
    );

    $first->assertCreated();

    // Identical mobile retry should return the same record.
    $this->postJson(
        '/api/patient/medication-doses',
        $payload
    )
        ->assertOk()
        ->assertJsonPath(
            'dose_log.id',
            $first->json('dose_log.id')
        );

    // Never create two records from one request UUID.
    $this->assertDatabaseCount('medication_dose_logs', 1);
}

public function test_medication_dose_model_preserves_explicit_utc_offset(): void
{
    $log = new MedicationDoseLog();

    // JavaScript ISO timestamp with milliseconds.
    $log->taken_at = '2026-11-21T06:22:29.487Z';

    $this->assertSame(
        '2026-11-21 06:22:29+00:00',
        $log->getAttributes()['taken_at']
    );

    // Equivalent timestamp supplied in Philippine time.
    $log->taken_at = '2026-11-21T14:22:29.487+08:00';

    $this->assertSame(
        '2026-11-21 06:22:29+00:00',
        $log->getAttributes()['taken_at']
    );

    // The test must not create medication records.
    $this->assertDatabaseCount('medication_dose_logs', 0);
}


    public function test_same_request_id_with_different_scheduled_occurrence_is_rejected(): void
    {
        $date = '2026-11-23';

        $this->travelTo(
            \Carbon\CarbonImmutable::parse(
                "$date 08:00:00",
                'Asia/Manila'
            )
        );

        $fixture = $this->createIssuedMedication();

        $fixture['item']->update([
            'frequency' => 'Twice daily',
            'schedule_type' => 'fixed',
            'as_needed' => false,
            'administration_times' => [
                '08:00',
                '12:00',
            ],
        ]);

        Sanctum::actingAs($fixture['user']);

        $this->travelTo(
            \Carbon\CarbonImmutable::parse(
                "$date 12:05:00",
                'Asia/Manila'
            )
        );

        $payload = [
            'prescription_item_id' => $fixture['item']->id,
            'request_id' => (string) Str::uuid(),
            'taken_at' => now()->toIso8601String(),
            'schedule_date' => $date,
            'schedule_time' => '08:00',
        ];

        // Record the original scheduled occasion.
        $first = $this->postJson(
            '/api/patient/medication-doses',
            $payload
        )->assertCreated();

        // An identical retry must return the original record.
        $this->postJson(
            '/api/patient/medication-doses',
            $payload
        )
            ->assertOk()
            ->assertJsonPath(
                'dose_log.id',
                $first->json('dose_log.id')
            );

        // The same UUID must not identify another occasion.
        $this->postJson(
            '/api/patient/medication-doses',
            array_merge($payload, [
                'schedule_time' => '12:00',
            ])
        )
            ->assertStatus(409)
            ->assertJsonPath(
                'message',
                'This confirmation identifier has already been used.'
            );

        $this->assertDatabaseCount('medication_dose_logs', 1);

        $this->assertDatabaseHas('medication_dose_logs', [
            'id' => $first->json('dose_log.id'),
            'prescription_item_id' => $fixture['item']->id,
            'request_id' => $payload['request_id'],
            'scheduled_for' => '2026-11-23 00:00:00+00:00',
        ]);
    }

public function test_patient_cannot_confirm_same_fixed_dose_twice_with_different_request_ids(): void
{
    // Fixed synthetic test time in Philippine timezone.
    $this->travelTo(
        \Carbon\CarbonImmutable::parse(
            '2026-11-23 09:00:00',
            'Asia/Manila'
        )
    );

    $fixture = $this->createIssuedMedication();

    // The doctor prescribed one occasion at 9:00 AM.
    $fixture['item']->update([
        'frequency' => 'Once daily',
        'schedule_type' => 'fixed',
        'as_needed' => false,
        'administration_times' => ['09:00'],
    ]);

    Sanctum::actingAs($fixture['user']);

    $payload = [
        'prescription_item_id' => $fixture['item']->id,
        'taken_at' => now()->toIso8601String(),

        // Doctor-defined scheduled occurrence.
        'schedule_date' => '2026-11-23',
        'schedule_time' => '09:00',
    ];

    // First confirmation should be accepted.
    $this->postJson(
        '/api/patient/medication-doses',
        array_merge($payload, [
            'request_id' => (string) Str::uuid(),
        ])
    )->assertCreated();

    // Second confirmation for the same 9:00 AM occasion,
    // but using a different request UUID.
    $this->postJson(
        '/api/patient/medication-doses',
        array_merge($payload, [
            'request_id' => (string) Str::uuid(),
        ])
    )->assertStatus(409);

    // Only one confirmation should exist.
    $this->assertDatabaseCount(
        'medication_dose_logs',
        1
    );
}

public function test_three_fixed_doses_can_be_confirmed_separately(): void
{
    $date = '2026-11-23';

    $this->travelTo(
        \Carbon\CarbonImmutable::parse(
            "$date 08:00:00",
            'Asia/Manila'
        )
    );

    $fixture = $this->createIssuedMedication();

    // Synthetic doctor-defined schedule.
    $fixture['item']->update([
        'frequency' => '3',
        'schedule_type' => 'fixed',
        'as_needed' => false,
        'administration_times' => [
            '08:00',
            '12:00',
            '20:00',
        ],
    ]);

    Sanctum::actingAs($fixture['user']);

    foreach (['08:00', '12:00', '20:00'] as $time) {
        // Simulate reaching each prescribed time.
        $this->travelTo(
            \Carbon\CarbonImmutable::parse(
                "$date $time:00",
                'Asia/Manila'
            )
        );

        $this->postJson(
            '/api/patient/medication-doses',
            [
                'prescription_item_id' => $fixture['item']->id,
                'request_id' => (string) Str::uuid(),
                'taken_at' => now()->toIso8601String(),
                'schedule_date' => $date,
                'schedule_time' => $time,
            ]
        )->assertCreated();
    }

    // Three different prescribed occasions
    // should produce three separate records.
    $this->assertDatabaseCount(
        'medication_dose_logs',
        3
    );

    $this->assertSame(
        3,
        MedicationDoseLog::query()
            ->where(
                'prescription_item_id',
                $fixture['item']->id
            )
            ->whereNotNull('scheduled_for')
            ->distinct()
            ->count('scheduled_for')
    );
}

public function test_fixed_schedule_requires_prescribed_occurrence(): void
{
    $this->travelTo(
        \Carbon\CarbonImmutable::parse(
            '2026-11-23 09:00:00',
            'Asia/Manila'
        )
    );

    $fixture = $this->createIssuedMedication();

    // Synthetic doctor-defined fixed schedule.
    $fixture['item']->update([
        'frequency' => 'Once daily',
        'schedule_type' => 'fixed',
        'as_needed' => false,
        'administration_times' => ['09:00'],
    ]);

    Sanctum::actingAs($fixture['user']);

    // Attempt a normal confirmation without
    // identifying the prescribed occasion.
    $response = $this->postJson(
        '/api/patient/medication-doses',
        [
            'prescription_item_id' => $fixture['item']->id,
            'request_id' => (string) Str::uuid(),
            'taken_at' => now()->toIso8601String(),
        ]
    );

    $response->assertUnprocessable();

    $response->assertJsonValidationErrors([
        'schedule_date',
        'schedule_time',
    ]);

    $this->assertDatabaseCount(
        'medication_dose_logs',
        0
    );
}

public function test_scheduled_dose_history_requires_valid_date(): void
{
    $fixture = $this->createIssuedMedication();

    Sanctum::actingAs($fixture['user']);

    // Missing date should be rejected.
    $this->getJson(
        '/api/patient/medication-doses/scheduled'
    )
        ->assertUnprocessable()
        ->assertJsonValidationErrors('date');

    // Incorrect date formats should be rejected.
    foreach ([
        'invalid-date',
        '2026-11-23T09:00:00',
        '2026-13-23',
    ] as $invalidDate) {
        $this->getJson(
            '/api/patient/medication-doses/scheduled?date='
            . urlencode($invalidDate)
        )
            ->assertUnprocessable()
            ->assertJsonValidationErrors('date');
    }
}


public function test_patient_can_view_confirmed_fixed_doses_for_selected_date(): void
{
    $this->travelTo(
        \Carbon\CarbonImmutable::parse(
            '2026-11-23 09:05:00',
            'Asia/Manila'
        )
    );

    $fixture = $this->createIssuedMedication();

    // The doctor defines the fixed schedule.
    $fixture['item']->update([
        'frequency' => 'Once daily',
        'schedule_type' => 'fixed',
        'as_needed' => false,
        'administration_times' => ['09:00'],
    ]);

    Sanctum::actingAs($fixture['user']);

    // Patient confirms an occasion already taken.
    $this->postJson(
        '/api/patient/medication-doses',
        [
            'prescription_item_id' => $fixture['item']->id,
            'request_id' => (string) Str::uuid(),
            'taken_at' => now()->toIso8601String(),
            'schedule_date' => '2026-11-23',
            'schedule_time' => '09:00',
        ]
    )->assertCreated();

    // Retrieve confirmed scheduled occasions for the date.
    $response = $this->getJson(
        '/api/patient/medication-doses/scheduled?date=2026-11-23'
    );

    $response
        ->assertOk()
        ->assertJsonCount(1, 'scheduled_doses')
        ->assertJsonPath(
            'scheduled_doses.0.prescription_item_id',
            $fixture['item']->id
        );

    $this->assertTrue(
        \Carbon\CarbonImmutable::parse(
            $response->json('scheduled_doses.0.scheduled_for')
        )->equalTo(
            \Carbon\CarbonImmutable::parse(
                '2026-11-23 09:00:00',
                'Asia/Manila'
            )
        )
    );
}

public function test_patient_only_sees_their_own_confirmed_scheduled_doses(): void
{
    $this->travelTo(
        \Carbon\CarbonImmutable::parse(
            '2026-11-23 11:00:00',
            'Asia/Manila'
        )
    );

    // Create two separate patients and prescriptions.
    $first = $this->createIssuedMedication();
    $second = $this->createIssuedMedication();

    // Synthetic doctor-prescribed schedule for testing only.
    foreach ([$first, $second] as $fixture) {
        $fixture['item']->update([
            'frequency' => 'Once daily',
            'schedule_type' => 'fixed',
            'as_needed' => false,
            'administration_times' => ['10:45'],
        ]);
    }

    // Record one scheduled confirmation for each patient.
    $firstLog = MedicationDoseLog::create([
        'patient_id' => $first['patient']->id,
        'prescription_item_id' => $first['item']->id,
        'recorded_by_user_id' => $first['user']->id,
        'taken_at' => now()->subMinutes(5),
        'scheduled_for' => '2026-11-23T10:45:00+08:00',
        'request_id' => (string) Str::uuid(),
    ]);

    $secondLog = MedicationDoseLog::create([
        'patient_id' => $second['patient']->id,
        'prescription_item_id' => $second['item']->id,
        'recorded_by_user_id' => $second['user']->id,
        'taken_at' => now()->subMinutes(5),
        'scheduled_for' => '2026-11-23T10:45:00+08:00',
        'request_id' => (string) Str::uuid(),
    ]);

    // Patient A must see only Patient A's confirmation.
    Sanctum::actingAs($first['user']);

    $this->getJson(
        '/api/patient/medication-doses/scheduled?date=2026-11-23'
    )
        ->assertOk()
        ->assertJsonCount(1, 'scheduled_doses')
        ->assertJsonPath(
            'scheduled_doses.0.id',
            $firstLog->id
        )
        ->assertJsonPath(
            'scheduled_doses.0.prescription_item_id',
            $first['item']->id
        );

    // Patient B must see only Patient B's confirmation.
    Sanctum::actingAs($second['user']);

    $this->getJson(
        '/api/patient/medication-doses/scheduled?date=2026-11-23'
    )
        ->assertOk()
        ->assertJsonCount(1, 'scheduled_doses')
        ->assertJsonPath(
            'scheduled_doses.0.id',
            $secondLog->id
        );

    // Both records exist, but access remains isolated.
    $this->assertDatabaseCount('medication_dose_logs', 2);
}

public function test_scheduled_dose_history_respects_philippine_date_boundaries(): void
{
    // Create the prescription before all synthetic dose occasions.
    $this->travelTo(
        \Carbon\CarbonImmutable::parse(
            '2026-11-22 21:00:00',
            'Asia/Manila'
        )
    );

    $fixture = $this->createIssuedMedication();

    $fixture['item']->update([
        'frequency' => 'Twice daily',
        'schedule_type' => 'fixed',
        'as_needed' => false,
        'administration_times' => ['00:00', '23:59'],
    ]);

    // Move the test clock beyond every recorded occasion.
    $this->travelTo(
        \Carbon\CarbonImmutable::parse(
            '2026-11-24 12:00:00',
            'Asia/Manila'
        )
    );

    $times = [
        'previous' => '2026-11-22T23:59:00+08:00',
        'start' => '2026-11-23T00:00:00+08:00',
        'end' => '2026-11-23T23:59:00+08:00',
        'next' => '2026-11-24T00:00:00+08:00',
    ];

    $logs = [];

    foreach ($times as $key => $scheduledFor) {
        $logs[$key] = MedicationDoseLog::create([
            'patient_id' => $fixture['patient']->id,
            'prescription_item_id' => $fixture['item']->id,
            'recorded_by_user_id' => $fixture['user']->id,
            'taken_at' =>
                \Carbon\CarbonImmutable::parse(
                    $scheduledFor
                )->addMinute(),
            'scheduled_for' => $scheduledFor,
            'request_id' => (string) Str::uuid(),
        ]);
    }

    Sanctum::actingAs($fixture['user']);

    // November 23 must contain exactly two confirmations.
    $response = $this->getJson(
        '/api/patient/medication-doses/scheduled?date=2026-11-23'
    );

    $response
        ->assertOk()
        ->assertJsonPath('date', '2026-11-23')
        ->assertJsonCount(2, 'scheduled_doses');

    $returnedIds = array_column(
        $response->json('scheduled_doses'),
        'id'
    );

    $this->assertEqualsCanonicalizing(
        [
            $logs['start']->id,
            $logs['end']->id,
        ],
        $returnedIds
    );

    // The previous day's confirmation stays on November 22.
    $this->getJson(
        '/api/patient/medication-doses/scheduled?date=2026-11-22'
    )
        ->assertOk()
        ->assertJsonCount(1, 'scheduled_doses')
        ->assertJsonPath(
            'scheduled_doses.0.id',
            $logs['previous']->id
        );

    // The next day's confirmation stays on November 24.
    $this->getJson(
        '/api/patient/medication-doses/scheduled?date=2026-11-24'
    )
        ->assertOk()
        ->assertJsonCount(1, 'scheduled_doses')
        ->assertJsonPath(
            'scheduled_doses.0.id',
            $logs['next']->id
        );
}

public function test_patient_monthly_summary_is_empty_without_confirmed_doses(): void
{
    // Create an isolated fictional patient and prescription.
    $fixture = $this->createIssuedMedication();

    Sanctum::actingAs($fixture['user']);

    $prescriptionId = $fixture['item']->prescription_id;

    $this->getJson(
        '/api/patient/medication-doses/monthly'
        . '?month=2026-11'
        . '&prescription_id=' . $prescriptionId
    )
        ->assertOk()
        ->assertExactJson([
            'month' => '2026-11',
            'prescription_id' => $prescriptionId,
            'days' => [],
        ]);
}


public function test_patient_monthly_summary_counts_confirmations_by_date(): void
{
    $fixture = $this->createIssuedMedication();

    // Synthetic issued prescription for historical test dates.
    $fixture['item']->prescription()->update([
        'issued_at' => '2026-11-27T08:00:00+08:00',
    ]);

    $records = [
        [
            'scheduled_for' => '2026-11-28T09:00:00+08:00',
            'taken_at' => '2026-11-28T09:05:00+08:00',
        ],
        [
            'scheduled_for' => '2026-11-28T21:00:00+08:00',
            'taken_at' => '2026-11-28T21:05:00+08:00',
        ],
        [
            'scheduled_for' => '2026-11-29T09:00:00+08:00',
            'taken_at' => '2026-11-29T09:05:00+08:00',
        ],
    ];

    foreach ($records as $record) {
        MedicationDoseLog::create([
            'patient_id' => $fixture['patient']->id,
            'prescription_item_id' => $fixture['item']->id,
            'recorded_by_user_id' => $fixture['user']->id,
            'request_id' => (string) Str::uuid(),
            'scheduled_for' => $record['scheduled_for'],
            'taken_at' => $record['taken_at'],
        ]);
    }

    Sanctum::actingAs($fixture['user']);

    $prescriptionId = $fixture['item']->prescription_id;

    $this->getJson(
        '/api/patient/medication-doses/monthly'
        . '?month=2026-11'
        . '&prescription_id=' . $prescriptionId
    )
        ->assertOk()
        ->assertExactJson([
            'month' => '2026-11',
            'prescription_id' => $prescriptionId,
            'days' => [
                [
                    'date' => '2026-11-28',
                    'confirmed_count' => 2,
                ],
                [
                    'date' => '2026-11-29',
                    'confirmed_count' => 1,
                ],
            ],
        ]);
}

public function test_monthly_summary_protects_other_patients_records(): void
{
    // Two completely separate fictional patients.
    $patientA = $this->createIssuedMedication();
    $patientB = $this->createIssuedMedication();

    // Historical prescription dates for isolated testing.
    $patientA['item']->prescription()->update([
        'issued_at' => '2026-11-27T08:00:00+08:00',
    ]);

    $patientB['item']->prescription()->update([
        'issued_at' => '2026-11-27T08:00:00+08:00',
    ]);

    // Patient A's confirmation.
    MedicationDoseLog::create([
        'patient_id' => $patientA['patient']->id,
        'prescription_item_id' => $patientA['item']->id,
        'recorded_by_user_id' => $patientA['user']->id,
        'request_id' => (string) Str::uuid(),
        'scheduled_for' => '2026-11-28T08:00:00+08:00',
        'taken_at' => '2026-11-28T08:05:00+08:00',
    ]);

    // Patient B's confirmation.
    MedicationDoseLog::create([
        'patient_id' => $patientB['patient']->id,
        'prescription_item_id' => $patientB['item']->id,
        'recorded_by_user_id' => $patientB['user']->id,
        'request_id' => (string) Str::uuid(),
        'scheduled_for' => '2026-11-29T08:00:00+08:00',
        'taken_at' => '2026-11-29T08:05:00+08:00',
    ]);

    // Authenticate as Patient A.
    Sanctum::actingAs($patientA['user']);

    $ownPrescriptionId =
        $patientA['item']->prescription_id;

    $otherPrescriptionId =
        $patientB['item']->prescription_id;

    // Patient A sees only their own confirmation.
    $this->getJson(
        '/api/patient/medication-doses/monthly'
        . '?month=2026-11'
        . '&prescription_id=' . $ownPrescriptionId
    )
        ->assertOk()
        ->assertExactJson([
            'month' => '2026-11',
            'prescription_id' => $ownPrescriptionId,
            'days' => [
                [
                    'date' => '2026-11-28',
                    'confirmed_count' => 1,
                ],
            ],
        ]);

    // Patient A must not access Patient B's prescription.
    $this->getJson(
        '/api/patient/medication-doses/monthly'
        . '?month=2026-11'
        . '&prescription_id=' . $otherPrescriptionId
    )->assertNotFound();
}

public function test_monthly_summary_can_filter_by_medication(): void
{
    $fixture = $this->createIssuedMedication();

    $prescription = $fixture['item']->prescription;

    // Historical fictional prescription for testing.
    $prescription->update([
        'issued_at' => '2026-11-27T07:00:00+08:00',
    ]);

    // A second medicine under the SAME prescription.
    $secondMedication = $prescription->items()->create([
        'medicine' => 'TEST ONLY - Medication B',
        'dosage' => '1 test unit',
        'frequency' => 'Once daily',
        'schedule_type' => 'fixed',
        'administration_times' => ['09:00'],
    ]);

    $records = [
        [
            'item_id' => $fixture['item']->id,
            'time' => '2026-11-28T08:00:00+08:00',
        ],
        [
            'item_id' => $fixture['item']->id,
            'time' => '2026-11-29T08:00:00+08:00',
        ],
        [
            'item_id' => $secondMedication->id,
            'time' => '2026-11-29T09:00:00+08:00',
        ],
    ];

    foreach ($records as $record) {
        MedicationDoseLog::create([
            'patient_id' => $fixture['patient']->id,
            'prescription_item_id' => $record['item_id'],
            'recorded_by_user_id' => $fixture['user']->id,
            'request_id' => (string) Str::uuid(),
            'scheduled_for' => $record['time'],
            'taken_at' => $record['time'],
        ]);
    }

    Sanctum::actingAs($fixture['user']);

    // Request only Medication A's monthly summary.
    $this->getJson(
        '/api/patient/medication-doses/monthly'
        . '?month=2026-11'
        . '&prescription_id=' . $prescription->id
        . '&prescription_item_id=' . $fixture['item']->id
    )
        ->assertOk()
        ->assertExactJson([
            'month' => '2026-11',
            'prescription_id' => $prescription->id,
            'days' => [
                [
                    'date' => '2026-11-28',
                    'confirmed_count' => 1,
                ],
                [
                    'date' => '2026-11-29',
                    'confirmed_count' => 1,
                ],
            ],
        ]);

    // All Medications: combine both medicines
    // within this prescription.
    $this->getJson(
        '/api/patient/medication-doses/monthly'
        . '?month=2026-11'
        . '&prescription_id=' . $prescription->id
    )
        ->assertOk()
        ->assertExactJson([
            'month' => '2026-11',
            'prescription_id' => $prescription->id,
            'days' => [
                [
                    'date' => '2026-11-28',
                    'confirmed_count' => 1,
                ],
                [
                    'date' => '2026-11-29',
                    'confirmed_count' => 2,
                ],
            ],
        ]);

    // Medication B: only its own confirmations.
    $this->getJson(
        '/api/patient/medication-doses/monthly'
        . '?month=2026-11'
        . '&prescription_id=' . $prescription->id
        . '&prescription_item_id=' . $secondMedication->id
    )
        ->assertOk()
        ->assertExactJson([
            'month' => '2026-11',
            'prescription_id' => $prescription->id,
            'days' => [
                [
                    'date' => '2026-11-29',
                    'confirmed_count' => 1,
                ],
            ],
        ]);

}

public function test_monthly_summary_rejects_medication_from_another_prescription(): void
{
    // Two different fictional prescriptions.
    $patientA = $this->createIssuedMedication();
    $patientB = $this->createIssuedMedication();

    // Authenticate as Patient A.
    Sanctum::actingAs($patientA['user']);

    $ownPrescriptionId =
        $patientA['item']->prescription_id;

    $otherMedicationId =
        $patientB['item']->id;

    // Try accessing Patient B's medication while
    // requesting Patient A's prescription.
    $this->getJson(
        '/api/patient/medication-doses/monthly'
        . '?month=2026-11'
        . '&prescription_id=' . $ownPrescriptionId
        . '&prescription_item_id=' . $otherMedicationId
    )->assertNotFound();
}

public function test_monthly_summary_uses_philippine_month_boundaries(): void
{
    $fixture = $this->createIssuedMedication();

    // Fictional prescription issued before November.
    $fixture['item']->prescription()->update([
        'issued_at' => '2026-10-30T08:00:00+08:00',
    ]);

    // UTC timestamps with Philippine calendar dates:
    //
    // Oct 31 16:30 UTC = Nov 1, 00:30 Philippine time
    // Nov 30 15:30 UTC = Nov 30, 23:30 Philippine time
    // Nov 30 16:30 UTC = Dec 1, 00:30 Philippine time

    $scheduledTimes = [
        '2026-10-31T16:30:00+00:00',
        '2026-11-30T15:30:00+00:00',
        '2026-11-30T16:30:00+00:00',
    ];

    foreach ($scheduledTimes as $time) {
        MedicationDoseLog::create([
            'patient_id' => $fixture['patient']->id,
            'prescription_item_id' => $fixture['item']->id,
            'recorded_by_user_id' => $fixture['user']->id,
            'request_id' => (string) Str::uuid(),
            'scheduled_for' => $time,
            'taken_at' => $time,
        ]);
    }

    Sanctum::actingAs($fixture['user']);

    $prescriptionId =
        $fixture['item']->prescription_id;

    $this->getJson(
        '/api/patient/medication-doses/monthly'
        . '?month=2026-11'
        . '&prescription_id=' . $prescriptionId
    )
        ->assertOk()
        ->assertExactJson([
            'month' => '2026-11',
            'prescription_id' => $prescriptionId,
            'days' => [
                [
                    'date' => '2026-11-01',
                    'confirmed_count' => 1,
                ],
                [
                    'date' => '2026-11-30',
                    'confirmed_count' => 1,
                ],
            ],
        ]);
}


public function test_monthly_summary_requires_authenticated_patient(): void
{
    $url = '/api/patient/medication-doses/monthly'
        . '?month=2026-11&prescription_id=1';

    // Unauthenticated users cannot access medication records.
    $this->getJson($url)->assertUnauthorized();

    // Doctors cannot use the patient-only endpoint.
    $doctor = User::factory()->create([
        'role' => 'doctor',
        'status' => 'active',
    ]);

    Sanctum::actingAs($doctor);

    $this->getJson($url)->assertForbidden();
}

public function test_monthly_summary_rejects_invalid_filters(): void
{
    $fixture = $this->createIssuedMedication();

    Sanctum::actingAs($fixture['user']);

    $prescriptionId = $fixture['item']->prescription_id;

    $url = '/api/patient/medication-doses/monthly'
        . '?prescription_id=' . $prescriptionId;

    // Invalid month formats must be rejected.
    foreach ([
        '2026-00',
        '2026-13',
        '2026-1',
        'invalid',
    ] as $month) {
        $this->getJson(
            $url . '&month=' . $month
        )
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['month']);
    }

    // Medication IDs must be valid integers.
    $this->getJson(
        $url
        . '&month=2026-11'
        . '&prescription_item_id=invalid'
    )
        ->assertUnprocessable()
        ->assertJsonValidationErrors([
            'prescription_item_id',
        ]);
}

    private function createPatient(User $user): Patient
    {
        return Patient::create([
            'user_id' => $user->id,
            'patient_number' => 'TEST-' . Str::upper(Str::random(10)),
            'first_name' => 'Test',
            'last_name' => 'Patient',
            'birth_date' => '2000-01-01',
            'sex' => 'male',
            'status' => 'active',
        ]);
    }

    private function createIssuedMedication(): array
    {
        $user = User::factory()->create([
            'role' => 'patient',
            'status' => 'active',
        ]);

        $doctor = User::factory()->create([
            'role' => 'doctor',
            'status' => 'active',
        ]);

        $patient = $this->createPatient($user);

        $appointment = Appointment::create([
            'appointment_number' =>
                'APT-DOSE-' . Str::upper(Str::random(8)),
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'created_by' => $doctor->id,
            'appointment_date' => now()->toDateString(),
            'appointment_time' => '09:00:00',
            'appointment_type' => 'walk_in',
            'status' => 'completed',
        ]);

        $queue = QueueEntry::create([
            'appointment_id' => $appointment->id,
            'doctor_id' => $doctor->id,
            'created_by' => $doctor->id,
            'queue_number' =>
                'Q-DOSE-' . Str::upper(Str::random(8)),
            'queue_date' => now()->toDateString(),
            'priority' => 'normal',
            'status' => 'completed',
            'queued_at' => now()->subHours(2),
            'completed_at' => now()->subHour(),
        ]);

        $consultation = Consultation::create([
            'queue_entry_id' => $queue->id,
            'doctor_id' => $doctor->id,
            'status' => 'completed',
            'completed_at' => now()->subHour(),
        ]);

        $prescription = Prescription::create([
            'consultation_id' => $consultation->id,
            'status' => 'issued',
            'issued_at' => now()->subMinutes(30),
        ]);

        $prescription->issued_by = $doctor->id;
        $prescription->save();


        $item = $prescription->items()->create([
            'medicine' => 'TEST ONLY - Medication A',
            'dosage' => '1 tablet',
            'frequency' => 'As needed',
            'schedule_type' => 'custom',
            'as_needed' => true,
            'administration_times' => null,
            'interval_hours' => null,
            'interval_scope' => null,
            'timing_instructions' =>
                'TEST ONLY - Follow doctor instructions for as-needed use.',
        ]);


        return compact('user', 'patient', 'item');
    }

public function test_fixed_dose_records_doctor_defined_occurrence(): void
{
    $this->travelTo(
        \Carbon\CarbonImmutable::parse(
            '2026-11-23 09:00:00',
            'Asia/Manila'
        )
    );

    $fixture = $this->createIssuedMedication();

    // Synthetic doctor-defined schedule.
    $fixture['item']->update([
        'frequency' => 'Once daily',
        'schedule_type' => 'fixed',
        'as_needed' => false,
        'administration_times' => ['09:00'],
    ]);

    Sanctum::actingAs($fixture['user']);

    $response = $this->postJson(
        '/api/patient/medication-doses',
        [
            'prescription_item_id' => $fixture['item']->id,
            'request_id' => (string) Str::uuid(),
            'taken_at' => now()->toIso8601String(),

            // Requested prescribed occasion.
            // Backend must verify these values.
            'schedule_date' => '2026-11-23',
            'schedule_time' => '09:00',
        ]
    );

    $response->assertCreated();

    $scheduledFor = $response->json(
        'dose_log.scheduled_for'
    );

    $this->assertNotNull(
        $scheduledFor,
        'The server must identify the prescribed occasion.'
    );

    $expected = \Carbon\CarbonImmutable::parse(
        '2026-11-23 09:00:00',
        'Asia/Manila'
    );

    $this->assertTrue(
        \Carbon\CarbonImmutable::parse($scheduledFor)
            ->equalTo($expected),
        'The scheduled occasion must match the doctor-defined time.'
    );

    $this->assertDatabaseCount(
        'medication_dose_logs',
        1
    );
}

public function test_medications_sharing_same_time_are_confirmed_independently(): void
{
    // Synthetic date and clock time.
    $date = '2026-11-23';
    $time = '10:15';

    $this->travelTo(
        \Carbon\CarbonImmutable::parse(
            "$date $time:00",
            'Asia/Manila'
        )
    );

    // Create a fictional patient and issued prescription.
    $fixture = $this->createIssuedMedication();

    // Medication A: fixed schedule at 10:15.
    $medicationA = $fixture['item'];

    $medicationA->update([
        'frequency' => '1',
        'schedule_type' => 'fixed',
        'as_needed' => false,
        'administration_times' => [$time],
        'interval_hours' => null,
        'interval_scope' => null,
    ]);

    // Medication B: separate item in the SAME prescription.
    $medicationB = $medicationA->replicate();
    $medicationB->medicine = 'TEST ONLY - Medication B';
    $medicationB->save();

    $this->assertNotEquals(
        $medicationA->id,
        $medicationB->id
    );

    $this->assertEquals(
        $medicationA->prescription_id,
        $medicationB->prescription_id
    );

    Sanctum::actingAs($fixture['user']);

    // STEP 1: Simulate confirming Medication A only.
    $this->postJson(
        '/api/patient/medication-doses',
        [
            'prescription_item_id' => $medicationA->id,
            'request_id' => (string) Str::uuid(),
            'taken_at' => now()->toIso8601String(),
            'schedule_date' => $date,
            'schedule_time' => $time,
        ]
    )->assertCreated();

    // A has one confirmation.
    $this->assertSame(
        1,
        MedicationDoseLog::where(
            'prescription_item_id',
            $medicationA->id
        )->count()
    );

    // B must NOT be automatically confirmed.
    $this->assertSame(
        0,
        MedicationDoseLog::where(
            'prescription_item_id',
            $medicationB->id
        )->count()
    );

    $this->assertDatabaseCount('medication_dose_logs', 1);

    // STEP 2: Simulate confirming Medication B separately.
    $this->postJson(
        '/api/patient/medication-doses',
        [
            'prescription_item_id' => $medicationB->id,
            'request_id' => (string) Str::uuid(),
            'taken_at' => now()->toIso8601String(),
            'schedule_date' => $date,
            'schedule_time' => $time,
        ]
    )->assertCreated();

    // Each medication should now have one independent record.
    $this->assertSame(
        1,
        MedicationDoseLog::where(
            'prescription_item_id',
            $medicationA->id
        )->count()
    );

    $this->assertSame(
        1,
        MedicationDoseLog::where(
            'prescription_item_id',
            $medicationB->id
        )->count()
    );

    $this->assertDatabaseCount('medication_dose_logs', 2);
}

public function test_patient_cannot_confirm_future_pm_occurrence_in_morning(): void
{
    $date = '2026-11-23';

    // Simulate 9:00 AM in the Philippines.
    $this->travelTo(
        \Carbon\CarbonImmutable::parse(
            "$date 09:00:00",
            'Asia/Manila'
        )
    );

    // Create a fictional patient and issued prescription.
    $fixture = $this->createIssuedMedication();

    // Doctor-prescribed morning and evening times.
    $fixture['item']->update([
        'frequency' => '2',
        'schedule_type' => 'fixed',
        'as_needed' => false,
        'administration_times' => [
            '09:00',
            '21:00',
        ],
        'interval_hours' => null,
        'interval_scope' => null,
    ]);

    Sanctum::actingAs($fixture['user']);

    // At 9:00 AM, attempt to confirm
    // the 9:00 PM scheduled occurrence.
    $response = $this->postJson(
        '/api/patient/medication-doses',
        [
            'prescription_item_id' => $fixture['item']->id,
            'request_id' => (string) Str::uuid(),

            // Actual reported time is NOW.
            'taken_at' => now()->toIso8601String(),

            // But the requested scheduled occasion
            // is still 12 hours in the future.
            'schedule_date' => $date,
            'schedule_time' => '21:00',
        ]
    );

    // The future PM occasion must not be confirmed.
    $response->assertUnprocessable();

    $this->assertDatabaseCount(
        'medication_dose_logs',
        0
    );
}

}
