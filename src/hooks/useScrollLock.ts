import { useEffect } from 'react';

/**
 * Custom hook to lock body scroll when a modal or overlay is open.
 * @param isOpen - Boolean indicating if the scroll should be locked.
 */
export const useScrollLock = (isOpen: boolean) => {
    useEffect(() => {
        if (isOpen) {
            // Get original body overflow
            const originalStyle = window.getComputedStyle(document.body).overflow;
            document.body.style.overflow = 'hidden';

            return () => {
                document.body.style.overflow = originalStyle === 'hidden' ? 'unset' : originalStyle;
            };
        }
    }, [isOpen]);
};
