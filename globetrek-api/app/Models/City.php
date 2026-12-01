<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class City extends Model
{
    protected $fillable = [
        'user_id',
        'city_name',
        'country',
        'emoji',
        'date',
        'notes',
        'lat',
        'lng',
    ];

    protected $casts = [
        'date' => 'datetime',
        'lat' => 'float',
        'lng' => 'float',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}