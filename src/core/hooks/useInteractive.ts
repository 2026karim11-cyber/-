import { useState, useEffect, useRef, useCallback } from 'react';

interface UseInteractiveProps {
    initialPosition?: { x: number; y: number };
    initialWidth?: number | null;
    minWidth?: number;
    initialHeight?: number | null;
    minHeight?: number;
    isDesktopOnly?: boolean;
}

export const useInteractive = ({
    initialPosition = { x: 0, y: 0 },
    initialWidth = null,
    minWidth = 320,
    initialHeight = null,
    minHeight = 200,
    isDesktopOnly = true
}: UseInteractiveProps = {}) => {
    const [position, setPosition] = useState(initialPosition);
    const [width, setWidth] = useState<number | null>(initialWidth);
    const [height, setHeight] = useState<number | null>(initialHeight);
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState<null | 'left' | 'right' | 'top' | 'bottom'>(null);

    const startRef = useRef({
        x: 0,
        y: 0,
        startX: 0,
        startY: 0,
        startWidth: 0,
        startHeight: 0
    });

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        if (isDesktopOnly && window.innerWidth < 768) return;

        setIsDragging(true);
        startRef.current = {
            x: e.clientX,
            y: e.clientY,
            startX: position.x,
            startY: position.y,
            startWidth: width || 0,
            startHeight: height || 0
        };

        e.preventDefault();
    }, [position, width, height, isDesktopOnly]);

    const handleResizeStart = useCallback((e: React.MouseEvent, direction: 'left' | 'right' | 'top' | 'bottom') => {
        if (isDesktopOnly && window.innerWidth < 768) return;

        setIsResizing(direction);
        startRef.current = {
            x: e.clientX,
            y: e.clientY,
            startX: position.x,
            startY: position.y,
            startWidth: width || 0,
            startHeight: height || 0
        };

        e.preventDefault();
        e.stopPropagation();
    }, [position, width, height, isDesktopOnly]);

    useEffect(() => {
        if (!isDragging && !isResizing) return;

        const handleMouseMove = (e: MouseEvent) => {
            if (isDragging) {
                const dx = e.clientX - startRef.current.x;
                const dy = e.clientY - startRef.current.y;
                setPosition({
                    x: startRef.current.startX + dx,
                    y: startRef.current.startY + dy
                });
            } else if (isResizing) {
                const dx = e.clientX - startRef.current.x;
                const dy = e.clientY - startRef.current.y;

                if (isResizing === 'left' || isResizing === 'right') {
                    const newWidth = isResizing === 'right'
                        ? startRef.current.startWidth + dx
                        : startRef.current.startWidth - dx;

                    if (newWidth >= minWidth) {
                        setWidth(newWidth);
                        if (isResizing === 'left') {
                            setPosition(p => ({ ...p, x: startRef.current.startX + dx }));
                        }
                    }
                }

                if (isResizing === 'top' || isResizing === 'bottom') {
                    const newHeight = isResizing === 'bottom'
                        ? startRef.current.startHeight + dy
                        : startRef.current.startHeight - dy;

                    if (newHeight >= minHeight) {
                        setHeight(newHeight);
                        if (isResizing === 'top') {
                            setPosition(p => ({ ...p, y: startRef.current.startY + dy }));
                        }
                    }
                }
            }
        };

        const handleMouseUp = () => {
            setIsDragging(false);
            setIsResizing(null);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, isResizing, minWidth, minHeight]);

    return {
        position,
        setPosition,
        width,
        setWidth,
        height,
        setHeight,
        isDragging,
        isResizing,
        handleMouseDown,
        handleResizeStart
    };
};
