<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MedicationDoseLog extends Model
{
    protected $table = 'medication_dose_logs';

    protected $fillable = [
        'patient_id',
        'prescription_item_id',
        'recorded_by_user_id',
        'taken_at',
        'scheduled_for',
        'request_id',
    ];

    protected function casts(): array
    {
        return [
            'taken_at' => 'immutable_datetime',
            'scheduled_for' => 'immutable_datetime',
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | Store Patient-Reported Time With Explicit UTC Offset
    |--------------------------------------------------------------------------
    |
    | PostgreSQL uses TIMESTAMPTZ for taken_at.
    |
    | Preserve the explicit +00:00 offset when writing so
    | PostgreSQL stores the correct instant.
    */

    public function setTakenAtAttribute($value): void
    {
        $this->attributes['taken_at'] =
            CarbonImmutable::parse($value)
                ->utc()
                ->startOfSecond()
                ->format('Y-m-d H:i:sP');
    }

    /*
    |--------------------------------------------------------------------------
    | Store Doctor-Defined Scheduled Time With Explicit UTC Offset
    |--------------------------------------------------------------------------
    |
    | scheduled_for represents the prescribed dosing occasion.
    | It is separate from the patient's reported taken_at time.
    |
    | Keep null for medication records without a verified
    | scheduled occurrence.
    |
    | Preserve an explicit UTC offset for PostgreSQL TIMESTAMPTZ.
    */

    public function setScheduledForAttribute($value): void
    {
        $this->attributes['scheduled_for'] =
            $value === null
                ? null
                : CarbonImmutable::parse($value)
                    ->utc()
                    ->startOfSecond()
                    ->format('Y-m-d H:i:sP');
    }

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function prescriptionItem(): BelongsTo
    {
        return $this->belongsTo(PrescriptionItem::class);
    }

    public function recordedByUser(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'recorded_by_user_id'
        );
    }
}
