<?php

if (!function_exists('dataTableResponse')) {
    function paginateResponse($data, $perPage, $appends = [])
    {
        $data = $data->paginate($perPage);

        if (!empty($appends)) {
            $data->getCollection()->each->append($appends);
        }

        return [
            'items' => $data->items(),
            'pagination' => [
                'total' => $data->total(),
                'total_pages' => ceil($data->total() / $data->perPage()),
                'per_page' => $data->perPage(),
                'prev_page' => !$data->onFirstPage() ? $data->currentPage() - 1 : false,
                'current_page' => $data->currentPage(),
                'next_page' => !$data->onLastPage() ? $data->currentPage() + 1 : false,
                'last_page' => $data->lastPage(),
                'from' => $data->firstItem(),
                'to' => $data->lastItem(),
                'has_more_pages' => $data->hasMorePages(),
            ],
        ];
    }
}

if (!function_exists('cando')) {
    function cando($permission)
    {
        $user = auth()->user();
        if ($user->hasRole('Super Admin')) {
            return true;
        }
        return $user->hasPermissionTo($permission);
    }
}
