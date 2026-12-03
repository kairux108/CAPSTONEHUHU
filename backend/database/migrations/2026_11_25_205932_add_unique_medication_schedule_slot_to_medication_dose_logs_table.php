<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('medication_dose_logs', function (Blueprint $table) {
            $table->unique(
                ['prescription_item_id', 'scheduled_for'],
                'med_dose_item_slot_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::table('medication_dose_logs', function (Blueprint $table) {
            $table->dropUnique('med_dose_item_slot_unique');
        });
    }
};
