<?php

namespace App\Services;

use Illuminate\Http\RedirectResponse;

class ResponseService
{
    public static function successResponse(string $message = "Success")
    {
        return redirect()->back()->with('success', $message);
    }

    public static function successRedirectResponse(string $path, $id = null, string $message = "Success"): RedirectResponse
    {
        return redirect()->route($path, $id)->with('success', $message);
    }

    public static function warningResponse(string $message)
    {
        return redirect()->back()->with('warning', $message);
    }

    public static function errorResponse($e = null)
    {
        logger()->error($e->getMessage());
        if ($e->getCode() == 23000) {
            // return; //if redirected back it deletes the resource of url on which it is redirected try deleting tech. from tech-company show
            return redirect()->back()->with('warning', 'Cannot delete because data is associated with other data');
        }
        return redirect()->back()->with('error', 'error')->send();
    }
}
