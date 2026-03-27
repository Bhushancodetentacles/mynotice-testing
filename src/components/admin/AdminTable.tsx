import React from 'react';
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';

export interface Column<T> {
    key: string;
    header: string;
    minWidth?: number;
    render: (row: T) => React.ReactNode;
}

interface AdminTableProps<T> {
    columns: Column<T>[];
    data: T[];
    rowKey: (row: T) => string;
    isLoading?: boolean;
    emptyIcon?: React.ReactNode;
    emptyText?: string;
    currentPage?: number;
    totalPages?: number;
    onPageChange?: (page: number) => void;
}

export default function AdminTable<T>({
    columns,
    data,
    rowKey,
    isLoading = false,
    emptyIcon,
    emptyText = 'No data found',
    currentPage = 1,
    totalPages = 1,
    onPageChange,
}: AdminTableProps<T>) {
    return (
        <div className="bg-white rounded-none sm:rounded-2xl border-y sm:border border-slate-200 shadow-sm w-full transition-all overflow-hidden">
            {/* Scrollable wrapper — enforces horizontal scroll */}
            <div className="overflow-x-auto w-full scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                <table className="w-full table-auto border-collapse border-spacing-0" style={{ minWidth: '850px' }}>
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    style={col.minWidth ? { minWidth: col.minWidth } : undefined}
                                    className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 whitespace-nowrap"
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {isLoading ? (
                            [...Array(5)].map((_, i) => (
                                <tr key={i}>
                                    {columns.map((col) => (
                                        <td key={col.key} className="px-4 py-3">
                                            <div className="h-4 bg-slate-100 rounded animate-pulse" />
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : data.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length} className="px-4 py-14 text-center">
                                    <div className="flex flex-col items-center gap-3 text-slate-400">
                                        {emptyIcon ?? <Inbox className="w-12 h-12 text-slate-300" />}
                                        <p className="text-slate-500">{emptyText}</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            data.map((row) => (
                                <tr key={rowKey(row)} className="hover:bg-slate-50/70 transition-colors">
                                    {columns.map((col) => (
                                        <td key={col.key} className="px-4 py-3 text-sm text-slate-700 align-middle">
                                            {col.render(row)}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {onPageChange && (
                <div className="px-4 py-3 sm:py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-slate-500 order-2 sm:order-1 text-center sm:text-left">
                        Showing <span className="font-semibold text-slate-700">{currentPage}</span> of{' '}
                        <span className="font-semibold text-slate-700">{totalPages}</span> pages
                    </div>
                    <div className="flex items-center gap-1.5 order-1 sm:order-2">
                        <button
                            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="p-2 sm:px-3 sm:py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 border border-slate-200 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5 min-w-[40px]"
                        >
                            <ChevronLeft className="w-4 h-4" />
                            <span className="hidden sm:inline">Prev</span>
                        </button>
                        <div className="flex items-center gap-1 mx-1">
                            {[...Array(totalPages)].map((_, i) => {
                                const pageNum = i + 1;
                                if (
                                    pageNum === 1 ||
                                    pageNum === totalPages ||
                                    (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                                ) {
                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => onPageChange(pageNum)}
                                            className={`w-9 h-9 flex items-center justify-center rounded-xl text-sm font-medium transition-all ${currentPage === pageNum
                                                    ? 'bg-[#356C37] text-white shadow-sm'
                                                    : 'text-slate-600 hover:bg-slate-100'
                                                }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                } else if (
                                    (pageNum === 2 && currentPage > 3) ||
                                    (pageNum === totalPages - 1 && currentPage < totalPages - 2)
                                ) {
                                    return <span key={pageNum} className="text-slate-300 px-0.5 select-none">...</span>;
                                }
                                return null;
                            })}
                        </div>
                        <button
                            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 sm:px-3 sm:py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 border border-slate-200 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5 min-w-[40px]"
                        >
                            <span className="hidden sm:inline">Next</span>
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
