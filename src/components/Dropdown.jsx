import { Children, useEffect, useId, useRef, useState } from 'react';
import styles from './Dropdown.module.css';

function Dropdown({ id, name, label, value = '', onChange, children, inline = false }) {
  const generatedId = useId();
  const controlId = id || generatedId;
  const listId = `${controlId}-options`;
  const options = Children.toArray(children).map(option => ({
    value: option.props.value,
    label: Children.toArray(option.props.children).join(' ').replace(/\s+/g, ' ').trim(),
  }));
  const selectedIndex = Math.max(0, options.findIndex(option => option.value === value));
  const selectedOption = options[selectedIndex];
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const [placement, setPlacement] = useState({ above: false, maxHeight: 320 });
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const searchRef = useRef({ text: '', time: 0 });

  useEffect(() => {
    if (!isOpen) return;

    const closeOutside = event => {
      if (!rootRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnResize = () => setIsOpen(false);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    window.addEventListener('resize', closeOnResize);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      window.removeEventListener('resize', closeOnResize);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const menu = menuRef.current;
    const option = menu?.children[activeIndex];
    if (!option) return;

    if (option.offsetTop < menu.scrollTop) {
      menu.scrollTop = option.offsetTop;
    } else if (option.offsetTop + option.offsetHeight > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = option.offsetTop + option.offsetHeight - menu.clientHeight;
    }
  }, [activeIndex, isOpen]);

  const openMenu = (index = selectedIndex) => {
    const bounds = triggerRef.current.getBoundingClientRect();
    const below = window.innerHeight - bounds.bottom - 16;
    const above = bounds.top - 16;
    const openAbove = below < 200 && above > below;
    setPlacement({
      above: openAbove,
      maxHeight: Math.max(96, Math.min(320, openAbove ? above : below)),
    });
    searchRef.current = { text: '', time: 0 };
    setActiveIndex(index);
    setIsOpen(true);
  };

  const selectOption = index => {
    const option = options[index];
    if (!option) return;
    if (option.value !== value) onChange({ target: { name, value: option.value } });
    setIsOpen(false);
    triggerRef.current.focus();
  };

  const handleKeyDown = event => {
    if (event.key === 'Tab') {
      setIsOpen(false);
      return;
    }
    if (event.key === 'Escape') {
      if (isOpen) event.preventDefault();
      setIsOpen(false);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (isOpen) selectOption(activeIndex);
      else openMenu();
      return;
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      if (event.key === 'Home') {
        if (isOpen) setActiveIndex(0);
        else openMenu(0);
      } else if (event.key === 'End') {
        if (isOpen) setActiveIndex(options.length - 1);
        else openMenu(options.length - 1);
      } else if (!isOpen) {
        openMenu();
      } else {
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        setActiveIndex(index => (index + direction + options.length) % options.length);
      }
      return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      const now = Date.now();
      const previous = searchRef.current;
      const text = (now - previous.time < 700 ? previous.text : '') + event.key.toLowerCase();
      const query = [...text].every(character => character === text[0]) ? text[0] : text;
      const start = isOpen ? activeIndex : selectedIndex;
      const indices = options.map((_, index) => (start + index + 1) % options.length);
      const match = indices.find(index => options[index].label.toLowerCase().startsWith(query));
      if (!isOpen) openMenu(match ?? selectedIndex);
      else if (match !== undefined) setActiveIndex(match);
      searchRef.current = { text, time: now };
    }
  };

  return (
    <div ref={rootRef} className={`${styles.field}${inline ? ` ${styles.inline}` : ''}`}>
      <label id={`${controlId}-label`} className={styles.label} htmlFor={controlId}>{label}</label>
      <div className={styles.control}>
        <button
          ref={triggerRef}
          id={controlId}
          type="button"
          role="combobox"
          aria-labelledby={`${controlId}-label`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listId : undefined}
          aria-activedescendant={isOpen ? `${controlId}-option-${activeIndex}` : undefined}
          className={`${styles.trigger}${value === '' ? ` ${styles.placeholder}` : ''}`}
          title={selectedOption?.label}
          onClick={() => isOpen ? setIsOpen(false) : openMenu()}
          onKeyDown={handleKeyDown}
        >
          <span className={styles.value}>{selectedOption?.label}</span>
          <svg className={styles.chevron} viewBox="0 0 256 256" aria-hidden="true">
            <path d="m48 96 80 80 80-80" />
          </svg>
        </button>
        {isOpen && (
          <ul
            ref={menuRef}
            id={listId}
            role="listbox"
            aria-labelledby={`${controlId}-label`}
            className={`${styles.menu}${placement.above ? ` ${styles.above}` : ''}`}
            style={{ maxHeight: placement.maxHeight }}
            onMouseDown={event => event.preventDefault()}
          >
            {options.map((option, index) => (
              <li
                id={`${controlId}-option-${index}`}
                key={option.value}
                role="option"
                aria-selected={option.value === value}
                className={`${styles.option}${index === activeIndex ? ` ${styles.highlighted}` : ''}`}
                onPointerMove={() => setActiveIndex(index)}
                onClick={() => selectOption(index)}
              >
                <span>{option.label}</span>
                {option.value === value && (
                  <svg className={styles.check} viewBox="0 0 256 256" aria-hidden="true">
                    <path d="m40 136 56 56L216 72" />
                  </svg>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Dropdown;
