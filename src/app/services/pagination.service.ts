import { Injectable } from '@angular/core';

export interface PaginationConfig {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
}

export interface PaginationResult<T> {
  items: T[];
  totalPages: number;
  startIndex: number;
  endIndex: number;
}

/**
 * Service for handling pagination logic and calculations.
 * Provides utilities for slicing arrays, calculating pages, and generating page numbers.
 */
@Injectable({
  providedIn: 'root'
})
export class PaginationService {
  /**
   * Paginates an array of items and returns the current page slice with metadata.
   * 
   * @template T - Type of items in the array
   * @param {T[]} items - Full array of items to paginate
   * @param {number} currentPage - Current page number (1-based)
   * @param {number} itemsPerPage - Number of items per page
   * @returns {PaginationResult<T>} Object containing paginated items and metadata
   * @example
   * const result = paginationService.getPaginatedItems(cities, 1, 8);
   * // Returns: { items: [...], totalPages: 3, startIndex: 1, endIndex: 8 }
   */
  getPaginatedItems<T>(items: T[], currentPage: number, itemsPerPage: number): PaginationResult<T> {
    const totalPages = this.getTotalPages(items.length, itemsPerPage);
    const validPage = Math.max(1, Math.min(currentPage, totalPages));
    
    const startIndex = (validPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, items.length);
    
    const paginatedItems = items.slice(startIndex, endIndex);
    
    return {
      items: paginatedItems,
      totalPages,
      startIndex: startIndex + 1,
      endIndex
    };
  }

  /**
   * Calculates total number of pages needed for pagination.
   * 
   * @param {number} totalItems - Total number of items
   * @param {number} itemsPerPage - Number of items per page
   * @returns {number} Total number of pages (minimum 1)
   */
  getTotalPages(totalItems: number, itemsPerPage: number): number {
    if (totalItems === 0 || itemsPerPage === 0) return 1;
    return Math.ceil(totalItems / itemsPerPage);
  }

  /**
   * Generates smart page number array with ellipsis for large page counts.
   * Always shows first and last page, with ellipsis for gaps.
   * 
   * @param {number} currentPage - Current active page number
   * @param {number} totalPages - Total number of pages
   * @param {number} [maxVisible=5] - Maximum visible page numbers (excluding ellipsis)
   * @returns {(number|string)[]} Array of page numbers and ellipsis strings
   * @example
   * getPageNumbers(5, 20, 5)
   * // Returns: [1, '...', 3, 4, 5, 6, 7, '...', 20]
   */
  getPageNumbers(currentPage: number, totalPages: number, maxVisible: number = 5): (number | string)[] {
    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | string)[] = [];
    const halfVisible = Math.floor(maxVisible / 2);

    // Always show first page
    pages.push(1);

    let startPage = Math.max(2, currentPage - halfVisible);
    let endPage = Math.min(totalPages - 1, currentPage + halfVisible);

    // Adjust if we're near the start
    if (currentPage <= halfVisible + 1) {
      endPage = Math.min(maxVisible, totalPages - 1);
    }

    // Adjust if we're near the end
    if (currentPage >= totalPages - halfVisible) {
      startPage = Math.max(2, totalPages - maxVisible + 1);
    }

    // Add ellipsis after first page if needed
    if (startPage > 2) {
      pages.push('...');
    }

    // Add middle pages
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    // Add ellipsis before last page if needed
    if (endPage < totalPages - 1) {
      pages.push('...');
    }

    // Always show last page
    if (totalPages > 1) {
      pages.push(totalPages);
    }

    return pages;
  }

  shouldShowPagination(totalItems: number, itemsPerPage: number): boolean {
    return totalItems > itemsPerPage;
  }
}

