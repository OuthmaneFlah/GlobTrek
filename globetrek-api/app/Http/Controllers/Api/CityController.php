<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\City;
use Illuminate\Http\Request;

class CityController extends Controller
{
    private function formatCity(City $city): array
    {
        return [
            'id' => $city->id,
            'cityName' => $city->city_name,
            'country' => $city->country,
            'emoji' => $city->emoji,
            'date' => $city->date?->toISOString(),
            'notes' => $city->notes ?? '',
            'position' => [
                'lat' => (float) $city->lat,
                'lng' => (float) $city->lng,
            ],
        ];
    }

    public function index(Request $request)
    {
        $cities = $request->user()
            ->cities()
            ->latest('id')
            ->get()
            ->map(fn (City $city) => $this->formatCity($city));

        return response()->json($cities);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'cityName' => ['required', 'string', 'max:120'],
            'country' => ['required', 'string', 'max:120'],
            'emoji' => ['required', 'string', 'max:20'],
            'date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'position.lat' => ['required', 'numeric', 'between:-90,90'],
            'position.lng' => ['required', 'numeric', 'between:-180,180'],
        ]);

        $city = $request->user()->cities()->create([
            'city_name' => $validated['cityName'],
            'country' => $validated['country'],
            'emoji' => $validated['emoji'],
            'date' => $validated['date'],
            'notes' => $validated['notes'] ?? null,
            'lat' => $validated['position']['lat'],
            'lng' => $validated['position']['lng'],
        ]);

        return response()->json($this->formatCity($city), 201);
    }

    public function show(Request $request, City $city)
    {
        if ($city->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        return response()->json($this->formatCity($city));
    }

    public function destroy(Request $request, City $city)
    {
        if ($city->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $city->delete();

        return response()->json(['message' => 'City deleted']);
    }
}