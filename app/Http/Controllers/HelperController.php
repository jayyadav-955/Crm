<?php

namespace App\Http\Controllers;

use App\Models\Company;
use App\Models\PostalCode;
use Illuminate\Http\Request;

class HelperController extends Controller
{
    public function postaldata($pincode)
    {
        $data = PostalCode::where('pincode', $pincode)->first();
        if ($data) {
            return response()->json([
                'status' => 'success',
                'data' => [
                    'pincode' => $data->pincode,
                    'district' => $data->district,
                    'state' => $data->state,
                ]
            ], 200);
        } else {
            return response()->json([
                'status' => 'success',
                'message' => 'Pincode not found'
            ], 200);
        }
    }
    public function searchCompany(Request $request)
    {
        $query = $request->input('query');

        if ($query) {
            $customers = Company::accessFiltered()
                ->where(function ($q) use ($query) {
                    $q->where('company_name', 'like', '%' . $query . '%')
                        ->orWhere('email', 'like', '%' . $query . '%')
                        ->orWhere('a_email', 'like', '%' . $query . '%')
                        ->orWhere('phone', 'like', '%' . $query . '%')
                        ->orWhere('a_phone', 'like', '%' . $query . '%');
                })
                ->select('id', 'company_name', 'email', 'a_email', 'phone', 'a_phone')
                ->get();

            return response()->json($customers);
        }
    }

    public function globalSearch(Request $request)
    {
        $query = $request->input('query');

        if ($query) {
            $company = Company::accessFiltered()
                ->where(function ($q) use ($query) {
                    $q->where('company_name', 'like', '%' . $query . '%')
                        ->orWhere('email', 'like', '%' . $query . '%')
                        ->orWhere('a_email', 'like', '%' . $query . '%')
                        ->orWhere('phone', 'like', '%' . $query . '%')
                        ->orWhere('a_phone', 'like', '%' . $query . '%');
                })
                ->select('id', 'company_name', 'email', 'a_email', 'phone', 'a_phone')
                ->get();

            return response()->json($company);
        }
    }
}
