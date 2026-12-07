import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TablePaste } from '../src/js/behaviours/table-paste.js';

const { showModal, close } = HTMLDialogElement.prototype;

function paste(control, text) {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } });
  control.dispatchEvent(event);
}

function choose(dialog, selector) {
  const input = dialog.querySelector(selector);
  input.checked = true;
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('TablePaste', () => {
  beforeEach(() => {
    /** jsdom has no modal dialogs, so open and close only set the attribute. */
    HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    HTMLDialogElement.prototype.close = function () { this.open = false; };
    document.body.innerHTML = `
      <div id="rowMenu" hidden></div>
      <table class="table table--editable" data-table-paste="#rowTemplate">
        <thead class="table__header"><tr class="table__row"><th class="table__head">Name</th><th class="table__head">Price</th><th class="table__head"></th></tr></thead>
        <tbody class="table__body">
          <tr class="table__row">
            <td class="table__cell"><input class="table__control" value="Small"></td>
            <td class="table__cell"><input class="table__control table__control--number" value="10"></td>
            <td class="table__cell"></td>
          </tr>
        </tbody>
      </table>
      <template id="rowTemplate">
        <tr class="table__row">
          <td class="table__cell"><input class="table__control" value=""></td>
          <td class="table__cell"><input class="table__control table__control--number" value=""></td>
          <td class="table__cell"><button type="button" data-toggle data-toggle-target="#rowMenu">More</button></td>
        </tr>
      </template>`;
  });

  afterEach(() => {
    HTMLDialogElement.prototype.showModal = showModal;
    HTMLDialogElement.prototype.close = close;
    document.body.innerHTML = '';
  });

  it('adds the pasted lines as new rows, with their behaviours enhanced', () => {
    const table = document.querySelector('table');
    TablePaste.enhanceAll();
    const added = [];
    table.addEventListener('table:paste', event => added.push(...event.detail.added));

    paste(table.querySelector('.table__control'), 'Medium\t20\nLarge\t30\n');
    const dialog = document.querySelector('dialog.modal');
    choose(dialog, 'input[name="tablePasteMode"][value="add"]');
    dialog.querySelector('[data-paste-apply]').click();
    added[1].querySelector('[data-toggle]').click();

    expect({
      rows: [...table.tBodies[0].rows].map(row => [...row.querySelectorAll('.table__control')].map(c => c.value)),
      added: added.length,
      expanded: added[1].querySelector('[data-toggle]').getAttribute('aria-expanded'),
    }).toEqual({
      rows: [['Small', '10'], ['Medium', '20'], ['Large', '30']],
      added: 2,
      expanded: 'true',
    });
  });
});
