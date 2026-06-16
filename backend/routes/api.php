<?php

use App\Http\Controllers\Api\ArticleController;
use App\Http\Controllers\Api\AuthController;
use Illuminate\Support\Facades\Route;

// Guest / Authentication routes
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);

    // Article module routes protected by permissions/roles
    Route::prefix('articles')->group(function () {
        // Read operations (Admin and Intern can view articles)
        Route::get('/', [ArticleController::class, 'index'])->middleware('permission:view articles');
        Route::get('/{article}', [ArticleController::class, 'show'])->middleware('permission:view articles');

        // Write operations (Only Admin can manage articles)
        Route::post('/', [ArticleController::class, 'store'])->middleware('role:Admin');
        Route::post('/{article}', [ArticleController::class, 'update'])->middleware('role:Admin');
        Route::delete('/{article}', [ArticleController::class, 'destroy'])->middleware('role:Admin');
    });
});
