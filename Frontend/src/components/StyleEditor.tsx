import { useState, useEffect, CSSProperties } from 'react';
import { SelectedElementData } from './InspectorPanel';
import './StyleEditor.css';

/**
 * Props for the StyleEditor component
 */
export interface StyleEditorProps {
  /** The currently selected element */
  selectedElement: SelectedElementData;
  /** Initial CSS changes from the edited element's tracked state */
  initialCssChanges?: CSSProperties;
  /** Initial innerHTML from the edited element's tracked state */
  initialInnerHTML?: string;
  /** Initial classes from the edited element's tracked state */
  initialClasses?: string[];
  /** Callback invoked when CSS properties change */
  onChange: (css: CSSProperties) => void;
  /** Callback invoked when styles have been modified (dirty state) */
  onDirty: (isDirty: boolean) => void;
  /** Callback invoked when innerHTML changes */
  onInnerHTMLChange?: (innerHTML: string) => void;
  /** Callback invoked when classes change */
  onClassesChange?: (classes: string[]) => void;
}

/**
 * Font size state with value and unit
 */
interface FontSizeState {
  value: string;
  unit: 'px' | 'em' | 'rem';
}

/**
 * Spacing values for margin/padding (top, right, bottom, left)
 */
interface SpacingValues {
  top: string;
  right: string;
  bottom: string;
  left: string;
}

/**
 * StyleEditor Component
 *
 * Provides visual controls for modifying CSS properties of the selected element.
 * Includes sections for Typography, Colors, Spacing, and InnerHTML editing.
 * All changes are applied in real-time and trigger parent callbacks.
 *
 * @component
 */
function StyleEditor({
  selectedElement,
  initialCssChanges,
  initialInnerHTML,
  initialClasses,
  onChange,
  onDirty,
  onInnerHTMLChange,
  onClassesChange
}: StyleEditorProps) {
  // Section expansion state (innerHTML and classes expanded by default, others collapsed)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    classes: true,
    innerHTML: true,
    typography: false,
    colors: false,
    spacing: false,
  });

  // Classes state
  const [classes, setClasses] = useState('');

  // InnerHTML state
  const [innerHTML, setInnerHTML] = useState('');

  // Typography state
  const [fontSize, setFontSize] = useState<FontSizeState>({ value: '', unit: 'px' });
  const [fontWeight, setFontWeight] = useState('');
  const [textAlign, setTextAlign] = useState('');

  // Colors state
  const [color, setColor] = useState('');
  const [backgroundColor, setBackgroundColor] = useState('');

  // Spacing state
  const [padding, setPadding] = useState<SpacingValues>({ top: '', right: '', bottom: '', left: '' });
  const [margin, setMargin] = useState<SpacingValues>({ top: '', right: '', bottom: '', left: '' });

  // Initialize state from selected element
  useEffect(() => {
    if (selectedElement?.element) {
      const el = selectedElement.element;
      const computed = window.getComputedStyle(el);

      // Read classes - prioritize initialClasses (tracked state) over DOM
      if (initialClasses && initialClasses.length > 0) {
        setClasses(initialClasses.join(' '));
      } else {
        setClasses(Array.from(el.classList).join(' '));
      }

      // Read innerHTML - prioritize initialInnerHTML (tracked state) over DOM
      if (initialInnerHTML !== undefined) {
        setInnerHTML(initialInnerHTML);
      } else {
        setInnerHTML(el.innerHTML);
      }

      // Read typography - prioritize initialCssChanges (tracked state) over computed
      const trackedFontSize = initialCssChanges?.fontSize;
      if (trackedFontSize && typeof trackedFontSize === 'string') {
        const match = trackedFontSize.match(/^([\d.]+)(\w+)$/);
        if (match) {
          setFontSize({ value: match[1], unit: match[2] as 'px' | 'em' | 'rem' });
        }
      } else {
        const fontSizeValue = computed.fontSize;
        if (fontSizeValue) {
          const match = fontSizeValue.match(/^([\d.]+)(\w+)$/);
          if (match) {
            setFontSize({ value: match[1], unit: match[2] as 'px' | 'em' | 'rem' });
          }
        }
      }

      const trackedFontWeight = initialCssChanges?.fontWeight;
      setFontWeight((trackedFontWeight?.toString() || computed.fontWeight || ''));

      const trackedTextAlign = initialCssChanges?.textAlign;
      setTextAlign((trackedTextAlign?.toString() || computed.textAlign || ''));

      // Read colors - prioritize initialCssChanges (tracked state) over computed
      const trackedColor = initialCssChanges?.color;
      if (trackedColor && typeof trackedColor === 'string') {
        setColor(trackedColor);
      } else {
        setColor(rgbToHex(computed.color));
      }

      const trackedBgColor = initialCssChanges?.backgroundColor;
      if (trackedBgColor && typeof trackedBgColor === 'string') {
        setBackgroundColor(trackedBgColor);
      } else {
        setBackgroundColor(rgbToHex(computed.backgroundColor));
      }

      // Read spacing - prioritize initialCssChanges (tracked state) over computed
      // Parse tracked padding if available
      const trackedPadding = initialCssChanges?.padding;
      if (trackedPadding && typeof trackedPadding === 'string') {
        const parts = trackedPadding.split(' ').map(p => parsePixels(p));
        setPadding({
          top: parts[0] || '',
          right: parts[1] || parts[0] || '',
          bottom: parts[2] || parts[0] || '',
          left: parts[3] || parts[1] || parts[0] || '',
        });
      } else {
        setPadding({
          top: parsePixels(computed.paddingTop),
          right: parsePixels(computed.paddingRight),
          bottom: parsePixels(computed.paddingBottom),
          left: parsePixels(computed.paddingLeft),
        });
      }

      // Parse tracked margin if available
      const trackedMargin = initialCssChanges?.margin;
      if (trackedMargin && typeof trackedMargin === 'string') {
        const parts = trackedMargin.split(' ').map(p => parsePixels(p));
        setMargin({
          top: parts[0] || '',
          right: parts[1] || parts[0] || '',
          bottom: parts[2] || parts[0] || '',
          left: parts[3] || parts[1] || parts[0] || '',
        });
      } else {
        setMargin({
          top: parsePixels(computed.marginTop),
          right: parsePixels(computed.marginRight),
          bottom: parsePixels(computed.marginBottom),
          left: parsePixels(computed.marginLeft),
        });
      }
    }
  }, [selectedElement, initialCssChanges, initialInnerHTML, initialClasses]);

  // Helper: Convert rgb(r,g,b) to hex
  const rgbToHex = (rgb: string): string => {
    if (!rgb || rgb === 'rgba(0, 0, 0, 0)') return '';
    const match = rgb.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!match) return '';
    const r = parseInt(match[1]).toString(16).padStart(2, '0');
    const g = parseInt(match[2]).toString(16).padStart(2, '0');
    const b = parseInt(match[3]).toString(16).padStart(2, '0');
    return `#${r}${g}${b}`;
  };

  // Helper: Parse pixel values
  const parsePixels = (value: string): string => {
    if (!value || value === 'auto') return '';
    return value.replace('px', '');
  };

  // Generate CSS object from current state
  // Accepts optional override values to handle async state updates
  const generateCSSObject = (overrides?: {
    color?: string;
    backgroundColor?: string;
    fontSize?: FontSizeState;
    fontWeight?: string;
    textAlign?: string;
    padding?: SpacingValues;
    margin?: SpacingValues;
  }): CSSProperties => {
    const css: CSSProperties = {};

    const currentFontSize = overrides?.fontSize ?? fontSize;
    const currentFontWeight = overrides?.fontWeight ?? fontWeight;
    const currentTextAlign = overrides?.textAlign ?? textAlign;
    const currentColor = overrides?.color ?? color;
    const currentBackgroundColor = overrides?.backgroundColor ?? backgroundColor;
    const currentPadding = overrides?.padding ?? padding;
    const currentMargin = overrides?.margin ?? margin;

    if (currentFontSize.value) {
      css.fontSize = `${currentFontSize.value}${currentFontSize.unit}`;
    }
    if (currentFontWeight) {
      css.fontWeight = currentFontWeight;
    }
    if (currentTextAlign) {
      css.textAlign = currentTextAlign as any;
    }
    if (currentColor) {
      css.color = currentColor;
    }
    if (currentBackgroundColor) {
      css.backgroundColor = currentBackgroundColor;
    }
    if (currentPadding.top || currentPadding.right || currentPadding.bottom || currentPadding.left) {
      css.padding = `${currentPadding.top || 0}px ${currentPadding.right || 0}px ${currentPadding.bottom || 0}px ${currentPadding.left || 0}px`;
    }
    if (currentMargin.top || currentMargin.right || currentMargin.bottom || currentMargin.left) {
      css.margin = `${currentMargin.top || 0}px ${currentMargin.right || 0}px ${currentMargin.bottom || 0}px ${currentMargin.left || 0}px`;
    }

    return css;
  };

  // Apply style changes to element and notify parent
  // Accepts optional override values to handle async state updates
  const applyChanges = (overrides?: {
    color?: string;
    backgroundColor?: string;
    fontSize?: FontSizeState;
    fontWeight?: string;
    textAlign?: string;
    padding?: SpacingValues;
    margin?: SpacingValues;
  }) => {
    const cssObject = generateCSSObject(overrides);
    onChange(cssObject);
    onDirty(true);
  };

  // Apply single style property to element
  const applyStyleToElement = (property: keyof CSSStyleDeclaration, value: string) => {
    if (selectedElement?.element) {
      (selectedElement.element.style as any)[property] = value;
    }
  };

  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // Handle classes change
  const handleClassesChange = (value: string) => {
    setClasses(value);
    if (selectedElement?.element) {
      selectedElement.element.className = value;
    }
    if (onClassesChange) {
      // Convert string to array of classes (split by spaces, filter empty strings)
      const classArray = value.split(/\s+/).filter(c => c.length > 0);
      onClassesChange(classArray);
    }
    onDirty(true);
  };

  // Handle innerHTML change
  const handleInnerHTMLChange = (value: string) => {
    setInnerHTML(value);
    if (selectedElement?.element) {
      selectedElement.element.innerHTML = value;
    }
    if (onInnerHTMLChange) {
      onInnerHTMLChange(value);
    }
    onDirty(true);
  };

  // Handle font size change
  const handleFontSizeChange = (value: string, unit?: 'px' | 'em' | 'rem') => {
    const newFontSize = { value, unit: unit || fontSize.unit };
    setFontSize(newFontSize);
    if (value) {
      applyStyleToElement('fontSize', `${value}${newFontSize.unit}`);
      applyChanges({ fontSize: newFontSize });
    }
  };

  // Handle font weight change
  const handleFontWeightChange = (value: string) => {
    setFontWeight(value);
    applyStyleToElement('fontWeight', value);
    applyChanges({ fontWeight: value });
  };

  // Handle text align change
  const handleTextAlignChange = (value: string) => {
    setTextAlign(value);
    applyStyleToElement('textAlign', value);
    applyChanges({ textAlign: value });
  };

  // Handle color change
  const handleColorChange = (value: string) => {
    setColor(value);
    applyStyleToElement('color', value);
    applyChanges({ color: value });
  };

  // Handle background color change
  const handleBackgroundColorChange = (value: string) => {
    setBackgroundColor(value);
    applyStyleToElement('backgroundColor', value);
    applyChanges({ backgroundColor: value });
  };

  // Handle padding change
  const handlePaddingChange = (side: keyof SpacingValues, value: string) => {
    const newPadding = { ...padding, [side]: value };
    setPadding(newPadding);
    const paddingValue = `${newPadding.top || 0}px ${newPadding.right || 0}px ${newPadding.bottom || 0}px ${newPadding.left || 0}px`;
    applyStyleToElement('padding', paddingValue);
    applyChanges({ padding: newPadding });
  };

  // Handle margin change
  const handleMarginChange = (side: keyof SpacingValues, value: string) => {
    const newMargin = { ...margin, [side]: value };
    setMargin(newMargin);
    const marginValue = `${newMargin.top || 0}px ${newMargin.right || 0}px ${newMargin.bottom || 0}px ${newMargin.left || 0}px`;
    applyStyleToElement('margin', marginValue);
    applyChanges({ margin: newMargin });
  };

  return (
    <div className="style-editor">
      {/* InnerHTML Section */}
      <section className="style-section">
        <button
          className="section-header"
          onClick={() => toggleSection('innerHTML')}
          aria-expanded={expandedSections.innerHTML}
          type="button"
        >
          <span className="section-icon" aria-hidden="true">
            {expandedSections.innerHTML ? '▼' : '▶'}
          </span>
          <span className="section-title">InnerHTML</span>
        </button>
        {expandedSections.innerHTML && (
          <div className="section-content">
            <div className="control-group">
              <label htmlFor="innerHTML-input" className="control-label">
                Content
              </label>
              <textarea
                id="innerHTML-input"
                className="control-textarea"
                value={innerHTML}
                onChange={(e) => handleInnerHTMLChange(e.target.value)}
                rows={6}
                aria-label="Element inner HTML content"
              />
            </div>
          </div>
        )}
      </section>

      {/* Classes Section */}
      <section className="style-section">
        <button
          className="section-header"
          onClick={() => toggleSection('classes')}
          aria-expanded={expandedSections.classes}
          type="button"
        >
          <span className="section-icon" aria-hidden="true">
            {expandedSections.classes ? '▼' : '▶'}
          </span>
          <span className="section-title">Classes</span>
        </button>
        {expandedSections.classes && (
          <div className="section-content">
            <div className="control-group">
              <label htmlFor="classes-input" className="control-label">
                CSS Classes
              </label>
              <input
                id="classes-input"
                type="text"
                className="control-input"
                value={classes}
                onChange={(e) => handleClassesChange(e.target.value)}
                placeholder="e.g. btn btn-primary active"
                aria-label="CSS classes (space separated)"
              />
              <p className="control-help-text">
                Enter CSS classes separated by spaces
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Typography Section */}
      <section className="style-section">
        <button
          className="section-header"
          onClick={() => toggleSection('typography')}
          aria-expanded={expandedSections.typography}
          type="button"
        >
          <span className="section-icon" aria-hidden="true">
            {expandedSections.typography ? '▼' : '▶'}
          </span>
          <span className="section-title">Typography</span>
        </button>
        {expandedSections.typography && (
          <div className="section-content">
            {/* Font Size */}
            <div className="control-group">
              <label htmlFor="font-size-input" className="control-label">
                Font Size
              </label>
              <div className="control-with-unit">
                <input
                  id="font-size-input"
                  type="number"
                  className="control-input"
                  value={fontSize.value}
                  onChange={(e) => handleFontSizeChange(e.target.value)}
                  min="0"
                  step="1"
                />
                <select
                  className="control-select-unit"
                  value={fontSize.unit}
                  onChange={(e) => handleFontSizeChange(fontSize.value, e.target.value as 'px' | 'em' | 'rem')}
                  aria-label="Font size unit"
                >
                  <option value="px">px</option>
                  <option value="em">em</option>
                  <option value="rem">rem</option>
                </select>
              </div>
            </div>

            {/* Font Weight */}
            <div className="control-group">
              <label htmlFor="font-weight-input" className="control-label">
                Font Weight
              </label>
              <select
                id="font-weight-input"
                className="control-select"
                value={fontWeight}
                onChange={(e) => handleFontWeightChange(e.target.value)}
              >
                <option value="">Default</option>
                <option value="normal">Normal</option>
                <option value="bold">Bold</option>
                <option value="100">100</option>
                <option value="200">200</option>
                <option value="300">300</option>
                <option value="400">400</option>
                <option value="500">500</option>
                <option value="600">600</option>
                <option value="700">700</option>
                <option value="800">800</option>
                <option value="900">900</option>
              </select>
            </div>

            {/* Text Align */}
            <div className="control-group">
              <span className="control-label">Text Align</span>
              <div className="button-group" role="group" aria-label="Text alignment">
                <button
                  className={`btn-group-item ${textAlign === 'left' ? 'active' : ''}`}
                  onClick={() => handleTextAlignChange('left')}
                  aria-label="Align left"
                  aria-pressed={textAlign === 'left'}
                  type="button"
                >
                  Left
                </button>
                <button
                  className={`btn-group-item ${textAlign === 'center' ? 'active' : ''}`}
                  onClick={() => handleTextAlignChange('center')}
                  aria-label="Align center"
                  aria-pressed={textAlign === 'center'}
                  type="button"
                >
                  Center
                </button>
                <button
                  className={`btn-group-item ${textAlign === 'right' ? 'active' : ''}`}
                  onClick={() => handleTextAlignChange('right')}
                  aria-label="Align right"
                  aria-pressed={textAlign === 'right'}
                  type="button"
                >
                  Right
                </button>
                <button
                  className={`btn-group-item ${textAlign === 'justify' ? 'active' : ''}`}
                  onClick={() => handleTextAlignChange('justify')}
                  aria-label="Justify"
                  aria-pressed={textAlign === 'justify'}
                  type="button"
                >
                  Justify
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Colors Section */}
      <section className="style-section">
        <button
          className="section-header"
          onClick={() => toggleSection('colors')}
          aria-expanded={expandedSections.colors}
          type="button"
        >
          <span className="section-icon" aria-hidden="true">
            {expandedSections.colors ? '▼' : '▶'}
          </span>
          <span className="section-title">Colors</span>
        </button>
        {expandedSections.colors && (
          <div className="section-content">
            {/* Text Color */}
            <div className="control-group">
              <label htmlFor="color-input" className="control-label">
                Text Color
              </label>
              <div className="color-picker-group">
                <input
                  id="color-input"
                  type="color"
                  className="control-color-picker"
                  value={color || '#000000'}
                  onChange={(e) => handleColorChange(e.target.value)}
                  aria-label="Text color picker"
                />
                <input
                  type="text"
                  className="control-input color-hex-input"
                  value={color}
                  onChange={(e) => handleColorChange(e.target.value)}
                  placeholder="#000000"
                  aria-label="Text color hex value"
                />
              </div>
            </div>

            {/* Background Color */}
            <div className="control-group">
              <label htmlFor="background-color-input" className="control-label">
                Background Color
              </label>
              <div className="color-picker-group">
                <input
                  id="background-color-input"
                  type="color"
                  className="control-color-picker"
                  value={backgroundColor || '#ffffff'}
                  onChange={(e) => handleBackgroundColorChange(e.target.value)}
                  aria-label="Background color picker"
                />
                <input
                  type="text"
                  className="control-input color-hex-input"
                  value={backgroundColor}
                  onChange={(e) => handleBackgroundColorChange(e.target.value)}
                  placeholder="#ffffff"
                  aria-label="Background color hex value"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Spacing Section */}
      <section className="style-section">
        <button
          className="section-header"
          onClick={() => toggleSection('spacing')}
          aria-expanded={expandedSections.spacing}
          type="button"
        >
          <span className="section-icon" aria-hidden="true">
            {expandedSections.spacing ? '▼' : '▶'}
          </span>
          <span className="section-title">Spacing</span>
        </button>
        {expandedSections.spacing && (
          <div className="section-content">
            {/* Padding */}
            <div className="control-group">
              <span className="control-label">Padding (px)</span>
              <div className="box-model">
                <div className="box-model-side">
                  <label htmlFor="padding-top" className="box-model-label">Top</label>
                  <input
                    id="padding-top"
                    type="number"
                    className="control-input-small"
                    value={padding.top}
                    onChange={(e) => handlePaddingChange('top', e.target.value)}
                    min="0"
                  />
                </div>
                <div className="box-model-side">
                  <label htmlFor="padding-right" className="box-model-label">Right</label>
                  <input
                    id="padding-right"
                    type="number"
                    className="control-input-small"
                    value={padding.right}
                    onChange={(e) => handlePaddingChange('right', e.target.value)}
                    min="0"
                  />
                </div>
                <div className="box-model-side">
                  <label htmlFor="padding-bottom" className="box-model-label">Bottom</label>
                  <input
                    id="padding-bottom"
                    type="number"
                    className="control-input-small"
                    value={padding.bottom}
                    onChange={(e) => handlePaddingChange('bottom', e.target.value)}
                    min="0"
                  />
                </div>
                <div className="box-model-side">
                  <label htmlFor="padding-left" className="box-model-label">Left</label>
                  <input
                    id="padding-left"
                    type="number"
                    className="control-input-small"
                    value={padding.left}
                    onChange={(e) => handlePaddingChange('left', e.target.value)}
                    min="0"
                  />
                </div>
              </div>
            </div>

            {/* Margin */}
            <div className="control-group">
              <span className="control-label">Margin (px)</span>
              <div className="box-model">
                <div className="box-model-side">
                  <label htmlFor="margin-top" className="box-model-label">Top</label>
                  <input
                    id="margin-top"
                    type="number"
                    className="control-input-small"
                    value={margin.top}
                    onChange={(e) => handleMarginChange('top', e.target.value)}
                    min="0"
                  />
                </div>
                <div className="box-model-side">
                  <label htmlFor="margin-right" className="box-model-label">Right</label>
                  <input
                    id="margin-right"
                    type="number"
                    className="control-input-small"
                    value={margin.right}
                    onChange={(e) => handleMarginChange('right', e.target.value)}
                    min="0"
                  />
                </div>
                <div className="box-model-side">
                  <label htmlFor="margin-bottom" className="box-model-label">Bottom</label>
                  <input
                    id="margin-bottom"
                    type="number"
                    className="control-input-small"
                    value={margin.bottom}
                    onChange={(e) => handleMarginChange('bottom', e.target.value)}
                    min="0"
                  />
                </div>
                <div className="box-model-side">
                  <label htmlFor="margin-left" className="box-model-label">Left</label>
                  <input
                    id="margin-left"
                    type="number"
                    className="control-input-small"
                    value={margin.left}
                    onChange={(e) => handleMarginChange('left', e.target.value)}
                    min="0"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default StyleEditor;
