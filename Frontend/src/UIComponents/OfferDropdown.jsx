import React, { useEffect, useId, useRef, useState } from 'react';
import '../../src/Components/style/Dropdown.css'

export default function Dropdown({ value, options, onChange, className = '', ...buttonProps }) {
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const dropdownRef = useRef(null);
    const listboxRef = useRef(null);
    const triggerRef = useRef(null);
    const listboxId = useId();
    const selectedIndex = Math.max(options.indexOf(value), 0);

    useEffect(() => {
        if (!open) {
            return undefined;
        }

        function closeOnOutsideClick(event) {
            if (!dropdownRef.current?.contains(event.target)) {
                setOpen(false);
            }
        }

        document.addEventListener('pointerdown', closeOnOutsideClick);
        listboxRef.current?.focus();
        return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
    }, [open]);

    function openListbox(index = selectedIndex) {
        setActiveIndex(index);
        setOpen(true);
    }

    function selectOption(option) {
        onChange(option);
        setOpen(false);
        triggerRef.current?.focus();
    }

    function handleListboxKeyDown(event) {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex(index => (index + 1) % options.length);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex(index => (index - 1 + options.length) % options.length);
        } else if (event.key === 'Home') {
            event.preventDefault();
            setActiveIndex(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            setActiveIndex(options.length - 1);
        } else if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            selectOption(options[activeIndex]);
        } else if (event.key === 'Escape') {
            event.preventDefault();
            setOpen(false);
            triggerRef.current?.focus();
        } else if (event.key === 'Tab') {
            setOpen(false);
        }
    }

    return (
        <div ref={dropdownRef} className={`dropdown ${className}`.trim()}>
            <button
                {...buttonProps}
                ref={triggerRef}
                type="button"
                className="dropdown-trigger"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? listboxId : undefined}
                onClick={() => open ? setOpen(false) : openListbox()}
                onKeyDown={event => {
                    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                        event.preventDefault();
                        openListbox(selectedIndex);
                    }
                }}
            >
                <span className="dropdown-value">{value}</span>
                <svg
                    className={`dropdown-chevron${open ? ' is-open' : ''}`}
                    viewBox="0 0 12 8"
                    aria-hidden="true"
                >
                    <path d="m1 1 5 5 5-5" />
                </svg>
            </button>
            {open && (
                <div
                    ref={listboxRef}
                    id={listboxId}
                    className="dropdown-menu"
                    role="listbox"
                    aria-label={buttonProps['aria-label']}
                    aria-activedescendant={`${listboxId}-${activeIndex}`}
                    tabIndex={0}
                    onKeyDown={handleListboxKeyDown}
                >
                    {options.map((option, index) => (
                        <div
                            key={option}
                            id={`${listboxId}-${index}`}
                            className={[
                                'dropdown-option',
                                option === value ? 'is-selected' : '',
                                index === activeIndex ? 'is-active' : ''
                            ].filter(Boolean).join(' ')}
                            role="option"
                            aria-selected={option === value}
                            onMouseMove={() => setActiveIndex(index)}
                            onClick={event => {
                                event.preventDefault();
                                event.stopPropagation();
                                selectOption(option);
                            }}
                        >
                            {option}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
