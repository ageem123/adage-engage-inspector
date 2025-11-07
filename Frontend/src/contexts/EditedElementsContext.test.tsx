import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { EditedElementsProvider, useEditedElements } from './EditedElementsContext';

describe('EditedElementsContext', () => {
  it('should provide context value', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    expect(result.current).toBeDefined();
    expect(result.current.editedElements).toEqual([]);
    expect(result.current.activeElementId).toBeNull();
  });

  it('should add an element to the list', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement = document.createElement('div');
    mockElement.textContent = 'Test Element';
    const selector = 'div.test';

    act(() => {
      result.current.addElement(mockElement, selector);
    });

    expect(result.current.editedElements).toHaveLength(1);
    expect(result.current.editedElements[0].selector).toBe(selector);
    expect(result.current.editedElements[0].element).toBe(mockElement);
    expect(result.current.activeElementId).toBe(result.current.editedElements[0].id);
  });

  it('should not add duplicate elements', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement = document.createElement('div');
    const selector = 'div.test';

    act(() => {
      result.current.addElement(mockElement, selector);
    });

    const firstId = result.current.editedElements[0].id;

    act(() => {
      result.current.addElement(mockElement, selector);
    });

    // Should still have only 1 element
    expect(result.current.editedElements).toHaveLength(1);
    // Should make existing element active
    expect(result.current.activeElementId).toBe(firstId);
  });

  it('should set active element', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement1 = document.createElement('div');
    const mockElement2 = document.createElement('span');

    act(() => {
      result.current.addElement(mockElement1, 'div.test1');
      result.current.addElement(mockElement2, 'span.test2');
    });

    const element1Id = result.current.editedElements[0].id;
    const element2Id = result.current.editedElements[1].id;

    // Second element should be active initially
    expect(result.current.activeElementId).toBe(element2Id);

    act(() => {
      result.current.setActiveElement(element1Id);
    });

    expect(result.current.activeElementId).toBe(element1Id);
  });

  it('should update element CSS', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement = document.createElement('div');
    act(() => {
      result.current.addElement(mockElement, 'div.test');
    });

    const elementId = result.current.editedElements[0].id;
    const newCSS = { color: 'red', fontSize: '16px' };

    act(() => {
      result.current.updateElementCSS(elementId, newCSS);
    });

    expect(result.current.editedElements[0].cssChanges).toEqual(newCSS);
  });

  it('should update element innerHTML', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement = document.createElement('div');
    act(() => {
      result.current.addElement(mockElement, 'div.test');
    });

    const elementId = result.current.editedElements[0].id;
    const newHTML = '<strong>Bold text</strong>';

    act(() => {
      result.current.updateElementInnerHTML(elementId, newHTML);
    });

    expect(result.current.editedElements[0].innerHTML).toBe(newHTML);
  });

  it('should get active element', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement = document.createElement('div');
    act(() => {
      result.current.addElement(mockElement, 'div.test');
    });

    const activeElement = result.current.getActiveElement();
    expect(activeElement).not.toBeNull();
    expect(activeElement?.selector).toBe('div.test');
  });

  it('should remove element', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement1 = document.createElement('div');
    const mockElement2 = document.createElement('span');

    act(() => {
      result.current.addElement(mockElement1, 'div.test1');
      result.current.addElement(mockElement2, 'span.test2');
    });

    const element1Id = result.current.editedElements[0].id;

    act(() => {
      result.current.removeElement(element1Id);
    });

    expect(result.current.editedElements).toHaveLength(1);
    expect(result.current.editedElements[0].selector).toBe('span.test2');
  });

  it('should clear all elements', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement1 = document.createElement('div');
    const mockElement2 = document.createElement('span');

    act(() => {
      result.current.addElement(mockElement1, 'div.test1');
      result.current.addElement(mockElement2, 'span.test2');
    });

    expect(result.current.editedElements).toHaveLength(2);

    act(() => {
      result.current.clearAll();
    });

    expect(result.current.editedElements).toHaveLength(0);
    expect(result.current.activeElementId).toBeNull();
  });

  it('should update AI-generated CSS for specific element', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement = document.createElement('div');
    act(() => {
      result.current.addElement(mockElement, 'div.test');
    });

    const elementId = result.current.editedElements[0].id;
    const aiCSS = '.test { color: blue; }';

    act(() => {
      result.current.updateElementAICSS(elementId, aiCSS);
    });

    expect(result.current.editedElements[0].aiGeneratedCSS).toBe(aiCSS);
  });

  it('should update AI-generated JavaScript for specific element', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement = document.createElement('div');
    act(() => {
      result.current.addElement(mockElement, 'div.test');
    });

    const elementId = result.current.editedElements[0].id;
    const aiJS = 'element.style.color = "blue";';

    act(() => {
      result.current.updateElementAIJS(elementId, aiJS);
    });

    expect(result.current.editedElements[0].aiGeneratedJavascript).toBe(aiJS);
  });

  it('should update element classes', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement = document.createElement('div');
    act(() => {
      result.current.addElement(mockElement, 'div.test');
    });

    const elementId = result.current.editedElements[0].id;
    const newClasses = ['class1', 'class2', 'class3'];

    act(() => {
      result.current.updateElementClasses(elementId, newClasses);
    });

    expect(result.current.editedElements[0].classes).toEqual(newClasses);
  });

  it('should maintain state isolation between elements (AC4)', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement1 = document.createElement('div');
    const mockElement2 = document.createElement('span');

    act(() => {
      result.current.addElement(mockElement1, 'div.test1');
      result.current.addElement(mockElement2, 'span.test2');
    });

    const element1Id = result.current.editedElements[0].id;
    const element2Id = result.current.editedElements[1].id;

    // Update element 1
    act(() => {
      result.current.updateElementCSS(element1Id, { color: 'red' });
      result.current.updateElementAICSS(element1Id, '.test1 { color: red; }');
      result.current.updateElementInnerHTML(element1Id, '<strong>Element 1</strong>');
    });

    // Update element 2
    act(() => {
      result.current.updateElementCSS(element2Id, { color: 'blue' });
      result.current.updateElementAICSS(element2Id, '.test2 { color: blue; }');
      result.current.updateElementInnerHTML(element2Id, '<em>Element 2</em>');
    });

    // Verify element 1's state is unchanged by element 2's updates
    expect(result.current.editedElements[0].cssChanges).toEqual({ color: 'red' });
    expect(result.current.editedElements[0].aiGeneratedCSS).toBe('.test1 { color: red; }');
    expect(result.current.editedElements[0].innerHTML).toBe('<strong>Element 1</strong>');

    // Verify element 2's state is unchanged by element 1's updates
    expect(result.current.editedElements[1].cssChanges).toEqual({ color: 'blue' });
    expect(result.current.editedElements[1].aiGeneratedCSS).toBe('.test2 { color: blue; }');
    expect(result.current.editedElements[1].innerHTML).toBe('<em>Element 2</em>');
  });

  it('should maintain state integrity when switching active elements (AC3,AC5)', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement1 = document.createElement('div');
    const mockElement2 = document.createElement('span');

    act(() => {
      result.current.addElement(mockElement1, 'div.test1');
    });

    const element1Id = result.current.editedElements[0].id;

    // Make changes to element 1
    act(() => {
      result.current.updateElementCSS(element1Id, { fontSize: '20px' });
    });

    // Add element 2 (becomes active)
    act(() => {
      result.current.addElement(mockElement2, 'span.test2');
    });

    const element2Id = result.current.editedElements[1].id;
    expect(result.current.activeElementId).toBe(element2Id);

    // Make changes to element 2
    act(() => {
      result.current.updateElementCSS(element2Id, { fontSize: '14px' });
    });

    // Switch back to element 1
    act(() => {
      result.current.setActiveElement(element1Id);
    });

    // Verify element 1's changes were preserved
    const activeEl = result.current.getActiveElement();
    expect(activeEl?.cssChanges).toEqual({ fontSize: '20px' });
    expect(result.current.editedElements[1].cssChanges).toEqual({ fontSize: '14px' });
  });

  it('should revert DOM changes when removing element (AC5)', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement = document.createElement('div');
    mockElement.className = 'original-class';
    mockElement.style.color = 'black';
    mockElement.style.fontSize = '16px';

    act(() => {
      result.current.addElement(mockElement, 'div.test');
    });

    const elementId = result.current.editedElements[0].id;

    // Apply CSS changes
    act(() => {
      result.current.updateElementCSS(elementId, { color: 'red', fontSize: '20px' });
    });

    // Manually apply the styles (simulating what StyleEditor does)
    mockElement.style.color = 'red';
    mockElement.style.fontSize = '20px';

    // Verify styles are applied
    expect(mockElement.style.color).toBe('red');
    expect(mockElement.style.fontSize).toBe('20px');

    // Remove the element
    act(() => {
      result.current.removeElement(elementId);
    });

    // Verify DOM changes were reverted
    expect(mockElement.style.color).toBe('');
    expect(mockElement.style.fontSize).toBe('');
  });

  it('should clear active element when removing active element (AC4)', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement = document.createElement('div');

    act(() => {
      result.current.addElement(mockElement, 'div.test');
    });

    const elementId = result.current.editedElements[0].id;
    expect(result.current.activeElementId).toBe(elementId);

    // Remove the only element
    act(() => {
      result.current.removeElement(elementId);
    });

    // Verify active element is cleared
    expect(result.current.activeElementId).toBeNull();
    expect(result.current.editedElements).toHaveLength(0);
  });

  it('should set next element as active when removing active element from multi-element list', () => {
    const { result } = renderHook(() => useEditedElements(), {
      wrapper: EditedElementsProvider,
    });

    const mockElement1 = document.createElement('div');
    const mockElement2 = document.createElement('span');

    act(() => {
      result.current.addElement(mockElement1, 'div.test1');
      result.current.addElement(mockElement2, 'span.test2');
    });

    const element1Id = result.current.editedElements[0].id;
    const element2Id = result.current.editedElements[1].id;

    // element2 should be active (last added)
    expect(result.current.activeElementId).toBe(element2Id);

    // Remove the active element (element2)
    act(() => {
      result.current.removeElement(element2Id);
    });

    // element1 should now be active
    expect(result.current.activeElementId).toBe(element1Id);
    expect(result.current.editedElements).toHaveLength(1);
  });

  // Story 4.4: Compilation tests with metadata
  describe('Compilation functions (Story 4.4)', () => {
    it('should compile manual CSS with metadata comments (AC1, AC4)', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      const mockElement = document.createElement('div');
      mockElement.className = 'test-button';

      act(() => {
        result.current.addElement(mockElement, '.test-button');
      });

      const elementId = result.current.editedElements[0].id;

      // Add manual CSS changes
      act(() => {
        result.current.updateElementCSS(elementId, {
          color: 'red',
          fontSize: '20px',
          backgroundColor: 'blue'
        });
      });

      // Compile CSS
      const compiledCss = result.current.compileAllCss();

      // Verify metadata is present
      expect(compiledCss).toContain(`/* EL_ID: ${elementId}`);
      expect(compiledCss).toContain('SEL: .test-button');
      expect(compiledCss).toContain('TYPE: manual');
      expect(compiledCss).toContain(`/* END EL_ID: ${elementId} */`);

      // Verify CSS content (camelCase converted to kebab-case)
      expect(compiledCss).toContain('color: red');
      expect(compiledCss).toContain('font-size: 20px');
      expect(compiledCss).toContain('background-color: blue');
    });

    it('should compile AI-generated CSS with metadata comments (AC1, AC4)', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      const mockElement = document.createElement('h1');

      act(() => {
        result.current.addElement(mockElement, '#main-title');
      });

      const elementId = result.current.editedElements[0].id;

      // Add AI-generated CSS
      const aiCss = '#main-title {\n  color: purple;\n  font-weight: bold;\n}';
      act(() => {
        result.current.updateElementAICSS(elementId, aiCss);
      });

      // Compile CSS
      const compiledCss = result.current.compileAllCss();

      // Verify metadata is present
      expect(compiledCss).toContain(`/* EL_ID: ${elementId}`);
      expect(compiledCss).toContain('SEL: #main-title');
      expect(compiledCss).toContain('TYPE: ai');
      expect(compiledCss).toContain(`/* END EL_ID: ${elementId} */`);

      // Verify AI CSS content is preserved
      expect(compiledCss).toContain('color: purple');
      expect(compiledCss).toContain('font-weight: bold');
    });

    it('should prioritize AI CSS over manual CSS (AC3 - merging strategy)', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      const mockElement = document.createElement('button');

      act(() => {
        result.current.addElement(mockElement, '.submit-btn');
      });

      const elementId = result.current.editedElements[0].id;

      // Add manual CSS first
      act(() => {
        result.current.updateElementCSS(elementId, { color: 'red' });
      });

      // Add AI CSS (should take precedence)
      const aiCss = '.submit-btn { color: blue; }';
      act(() => {
        result.current.updateElementAICSS(elementId, aiCss);
      });

      // Compile CSS
      const compiledCss = result.current.compileAllCss();

      // Should only contain AI CSS with TYPE: ai, not manual
      expect(compiledCss).toContain('TYPE: ai');
      expect(compiledCss).not.toContain('TYPE: manual');
      expect(compiledCss).toContain('color: blue');
      expect(compiledCss).not.toContain('color: red');
    });

    it('should compile JavaScript with metadata comments (AC2, AC5)', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      const mockElement = document.createElement('div');

      act(() => {
        result.current.addElement(mockElement, '.dynamic-content');
      });

      const elementId = result.current.editedElements[0].id;

      // Add AI-generated JavaScript
      const aiJs = 'element.style.opacity = "0.8";';
      act(() => {
        result.current.updateElementAIJS(elementId, aiJs);
      });

      // Compile JavaScript
      const compiledJs = result.current.compileAllJs();

      // Verify metadata is present
      expect(compiledJs).toContain(`/* EL_ID: ${elementId}`);
      expect(compiledJs).toContain('SEL: .dynamic-content');
      expect(compiledJs).toContain('TYPE: ai');
      expect(compiledJs).toContain(`/* END EL_ID: ${elementId} */`);

      // Verify JS content is preserved
      expect(compiledJs).toContain('element.style.opacity = "0.8"');
    });

    it('should compile multiple elements with proper metadata separation (AC1, AC4, AC5)', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      const mockElement1 = document.createElement('h1');
      const mockElement2 = document.createElement('p');
      const mockElement3 = document.createElement('button');

      act(() => {
        result.current.addElement(mockElement1, 'h1.title');
        result.current.addElement(mockElement2, 'p.description');
        result.current.addElement(mockElement3, 'button.cta');
      });

      const el1Id = result.current.editedElements[0].id;
      const el2Id = result.current.editedElements[1].id;
      const el3Id = result.current.editedElements[2].id;

      // Add different types of edits
      act(() => {
        result.current.updateElementCSS(el1Id, { color: 'blue' });
        result.current.updateElementAICSS(el2Id, 'p.description { font-size: 16px; }');
        result.current.updateElementAIJS(el3Id, 'element.addEventListener("click", handler);');
      });

      // Compile both CSS and JS
      const compiledCss = result.current.compileAllCss();
      const compiledJs = result.current.compileAllJs();

      // Verify all elements have proper metadata blocks in CSS
      expect(compiledCss).toContain(`/* EL_ID: ${el1Id}`);
      expect(compiledCss).toContain(`/* END EL_ID: ${el1Id} */`);
      expect(compiledCss).toContain(`/* EL_ID: ${el2Id}`);
      expect(compiledCss).toContain(`/* END EL_ID: ${el2Id} */`);

      // Verify JS has metadata for element 3
      expect(compiledJs).toContain(`/* EL_ID: ${el3Id}`);
      expect(compiledJs).toContain(`/* END EL_ID: ${el3Id} */`);
      expect(compiledJs).toContain('addEventListener');
    });

    it('should return empty string when no edits exist', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      // No elements added
      const compiledCss = result.current.compileAllCss();
      const compiledJs = result.current.compileAllJs();

      expect(compiledCss).toBe('');
      expect(compiledJs).toBe('');
    });

    it('should handle elements with no CSS or JS gracefully', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      const mockElement = document.createElement('div');

      act(() => {
        result.current.addElement(mockElement, '.empty-element');
      });

      // Don't add any CSS or JS changes
      const compiledCss = result.current.compileAllCss();
      const compiledJs = result.current.compileAllJs();

      // Should return empty strings since no changes were made
      expect(compiledCss).toBe('');
      expect(compiledJs).toBe('');
    });
  });

  // Story 4.5: Load elements tests with metadata parsing
  describe('Load elements from metadata (Story 4.5)', () => {
    it('should parse and load manual CSS with metadata (AC5)', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      // Create mock element in DOM
      const mockElement = document.createElement('button');
      mockElement.className = 'submit-btn';
      document.body.appendChild(mockElement);

      const css = `/* EL_ID: old-id-123 SEL: .submit-btn TYPE: manual */
.submit-btn {
  color: red;
  font-size: 16px;
}
/* END EL_ID: old-id-123 */`;

      act(() => {
        result.current.loadElements(css, '');
      });

      // Should have 1 element loaded
      expect(result.current.editedElements).toHaveLength(1);
      const loaded = result.current.editedElements[0];
      expect(loaded.selector).toBe('.submit-btn');
      expect(loaded.aiGeneratedCSS).toContain('color: red');
      expect(loaded.aiGeneratedCSS).toContain('font-size: 16px');

      // Cleanup
      document.body.removeChild(mockElement);
    });

    it('should parse and load AI CSS with metadata (AC5)', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      const mockElement = document.createElement('h1');
      document.body.appendChild(mockElement);

      const css = `/* EL_ID: abc-456 SEL: h1 TYPE: ai */
h1 { color: blue; font-weight: bold; }
/* END EL_ID: abc-456 */`;

      act(() => {
        result.current.loadElements(css, '');
      });

      expect(result.current.editedElements).toHaveLength(1);
      const loaded = result.current.editedElements[0];
      expect(loaded.selector).toBe('h1');
      expect(loaded.aiGeneratedCSS).toContain('color: blue');

      document.body.removeChild(mockElement);
    });

    it('should parse and load JavaScript with metadata (AC5)', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      const mockElement = document.createElement('div');
      mockElement.className = 'dynamic';
      document.body.appendChild(mockElement);

      const javascript = `/* EL_ID: js-789 SEL: .dynamic TYPE: ai */
element.style.opacity = "0.8";
/* END EL_ID: js-789 */`;

      act(() => {
        result.current.loadElements('', javascript);
      });

      expect(result.current.editedElements).toHaveLength(1);
      const loaded = result.current.editedElements[0];
      expect(loaded.selector).toBe('.dynamic');
      expect(loaded.aiGeneratedJavascript).toContain('opacity = "0.8"');

      document.body.removeChild(mockElement);
    });

    it('should parse multiple elements with CSS and JS (AC5, AC6)', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      const el1 = document.createElement('h1');
      const el2 = document.createElement('p');
      document.body.appendChild(el1);
      document.body.appendChild(el2);

      const css = `/* EL_ID: id1 SEL: h1 TYPE: ai */
h1 { color: red; }
/* END EL_ID: id1 */

/* EL_ID: id2 SEL: p TYPE: manual */
p {
  font-size: 14px;
}
/* END EL_ID: id2 */`;

      const javascript = `/* EL_ID: id1 SEL: h1 TYPE: ai */
element.classList.add('animated');
/* END EL_ID: id1 */`;

      act(() => {
        result.current.loadElements(css, javascript);
      });

      expect(result.current.editedElements).toHaveLength(2);

      const h1Element = result.current.editedElements.find(el => el.selector === 'h1');
      const pElement = result.current.editedElements.find(el => el.selector === 'p');

      expect(h1Element).toBeDefined();
      expect(h1Element!.aiGeneratedCSS).toContain('color: red');
      expect(h1Element!.aiGeneratedJavascript).toContain('animated');

      expect(pElement).toBeDefined();
      expect(pElement!.aiGeneratedCSS).toContain('font-size: 14px');

      document.body.removeChild(el1);
      document.body.removeChild(el2);
    });

    it('should set first element as active after loading (AC6, AC7)', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      const mockElement = document.createElement('button');
      document.body.appendChild(mockElement);

      const css = `/* EL_ID: btn-1 SEL: button TYPE: manual */
button { color: green; }
/* END EL_ID: btn-1 */`;

      act(() => {
        result.current.loadElements(css, '');
      });

      expect(result.current.editedElements).toHaveLength(1);
      expect(result.current.activeElementId).toBe(result.current.editedElements[0].id);

      document.body.removeChild(mockElement);
    });

    it('should clear existing elements before loading new ones (AC6)', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      const el1 = document.createElement('div');
      const el2 = document.createElement('span');
      document.body.appendChild(el1);
      document.body.appendChild(el2);

      // Add an element first
      act(() => {
        result.current.addElement(el1, 'div');
      });

      expect(result.current.editedElements).toHaveLength(1);

      // Load should clear existing and add new
      const css = `/* EL_ID: new-1 SEL: span TYPE: ai */
span { color: purple; }
/* END EL_ID: new-1 */`;

      act(() => {
        result.current.loadElements(css, '');
      });

      expect(result.current.editedElements).toHaveLength(1);
      expect(result.current.editedElements[0].selector).toBe('span');

      document.body.removeChild(el1);
      document.body.removeChild(el2);
    });

    it('should handle empty CSS and JS strings (AC8)', () => {
      const { result } = renderHook(() => useEditedElements(), {
        wrapper: EditedElementsProvider,
      });

      act(() => {
        result.current.loadElements('', '');
      });

      expect(result.current.editedElements).toHaveLength(0);
      expect(result.current.activeElementId).toBeNull();
    });
  });
});
