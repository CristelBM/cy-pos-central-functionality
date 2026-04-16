export const ItemClassificationPage = {
  selectors: {
    welcomeToastClose: '[role="alert"].toast.show button.btn-close',
    navbarMenuToggle: "#navbar-collapse i.fas",
    masterFilesMenuLabel:
      '#layout-menu a[href*="/master-files"] div.mx-1',
    itemClassificationMenuLabel:
      '#layout-menu a[href*="/item-classification"] div.mx-1',
    /** Fallback if layout-menu structure differs */
    masterFilesMenuLink: 'a.menu-link.menu-toggle[href*="/master-files"]',
    itemClassificationMenuLink: 'a.menu-link[href*="/item-classification"]',
    pageMarker: "#pager-tableitemclassification",
    tableRow: "#pager-tableitemclassification tbody tr",
    addButton: "#btn_add",
    pagerForm: "#pager-form",
    addEditModal: "#pager-add-edit-delete-modal",
    descriptionInput: '[name="item_classification_description"]',
    saveButton: "#save-pager-button",
    updateButton: "#update-pager",
    actionToggleButton: "button.dropdown-toggle",
    editButton: ".dropdown-menu.show .btn_edit",
    deleteButton: ".dropdown-menu.show .btn_delete",
    swalPopup: ".swal2-popup.swal2-show",
    confirmDeleteButton: "button.swal2-confirm, .btn.btn-danger.btn-sm",
    validationMessage:
      ".invalid-feedback:visible, .text-danger:visible, .swal2-container .swal2-html-container:visible",
    duplicateMessage: ".swal2-container .swal2-html-container:visible",
    maxLengthMessage: ".invalid-feedback:visible, .text-danger:visible",
    specialCharMessage: ".invalid-feedback:visible, .text-danger:visible",
  },

  dismissWelcomeToastIfPresent() {
    cy.get("body").then(($body) => {
      if ($body.find('[role="alert"].toast.show').length) {
        cy.get(this.selectors.welcomeToastClose, { timeout: 5000 })
          .first()
          .click({ force: true });
      }
    });
  },

  open() {
    this.dismissWelcomeToastIfPresent();
    cy.get(this.selectors.navbarMenuToggle, { timeout: 20000 })
      .first()
      .click({ force: true });

    cy.get("body").then(($body) => {
      if ($body.find(this.selectors.masterFilesMenuLabel).length) {
        cy.get(this.selectors.masterFilesMenuLabel)
          .first()
          .scrollIntoView()
          .click({ force: true });
        cy.get(this.selectors.itemClassificationMenuLabel)
          .first()
          .scrollIntoView()
          .click({ force: true });
        return;
      }

      cy.get(this.selectors.masterFilesMenuLink, { timeout: 20000 })
        .first()
        .scrollIntoView()
        .click({ force: true });
      cy.get("body").then(($b) => {
        if ($b.find(this.selectors.itemClassificationMenuLink).length) {
          cy.get(this.selectors.itemClassificationMenuLink)
            .first()
            .scrollIntoView()
            .click({ force: true });
        } else {
          cy.contains("a.menu-link", "Item Classification", { timeout: 20000 })
            .scrollIntoView()
            .click({ force: true });
        }
      });
    });
  },

  openWithAuthFallback() {
    cy.visit("/");
    cy.traccLogin();
    this.open();
  },

  assertPageLoaded() {
    cy.url({ timeout: 15000 }).should("include", "/item-classification");
    cy.get(this.selectors.pageMarker, { timeout: 20000 }).should("be.visible");
  },

  clickAdd() {
    cy.get(this.selectors.addButton).click({ force: true });
    cy.get(this.selectors.pagerForm, { timeout: 10000 }).should("be.visible");
  },

  typeDescription(value) {
    const safeValue = value ?? "";
    cy.get(this.selectors.pagerForm, { timeout: 10000 }).within(() => {
      cy.get(this.selectors.descriptionInput).click({ force: true }).clear({
        force: true,
      });

      if (safeValue.length) {
        cy.get(this.selectors.descriptionInput).type(safeValue, {
          force: true,
          parseSpecialCharSequences: false,
        });
      }
    });
  },

  clickSave() {
    cy.get(this.selectors.pagerForm, { timeout: 10000 }).should("be.visible");
    cy.get(this.selectors.saveButton).click({ force: true });
  },

  clickUpdate() {
    cy.get(this.selectors.pagerForm, { timeout: 10000 }).should("be.visible");
    cy.get(this.selectors.updateButton).click({ force: true });
  },

  /**
   * After a successful save, SweetAlert asks "Do you want to add another record?"
   * Yes (.swal2-confirm) keeps the modal open; No (.swal2-cancel) closes and returns to the grid.
   */
  dismissAddAnotherRecordPromptIfPresent() {
    cy.contains(this.selectors.swalPopup, /Item Classification.*(Saved|Updated)/i, {
      timeout: 15000,
    })
      .closest(".swal2-popup")
      .should("contain.text", "add another")
      .within(() => {
        cy.get(".swal2-cancel").first().click({ force: true });
      });
  },

  add(description) {
    this.clickAdd();
    this.typeDescription(description);
    this.clickSave();
    this.dismissAddAnotherRecordPromptIfPresent();
    cy.get(this.selectors.pageMarker, { timeout: 15000 }).should("be.visible");
  },

  findRow(description) {
    return cy.contains(this.selectors.tableRow, description, { timeout: 15000 });
  },

  assertRowExists(description) {
    this.findRow(description).should("be.visible");
  },

  assertRowNotExists(description) {
    cy.get("body").then(($body) => {
      const tableText = $body.find(this.selectors.pageMarker).text();
      expect(tableText).not.to.include(description);
    });
  },

  openActionMenu(description) {
    this.findRow(description)
      .closest("tr")
      .within(() => {
        cy.get(this.selectors.actionToggleButton).first().click({ force: true });
      });
  },

  clickEdit(description) {
    this.openActionMenu(description);
    cy.get(this.selectors.editButton).first().click({ force: true });
  },

  clickDelete(description) {
    this.openActionMenu(description);
    cy.get(this.selectors.deleteButton).first().click({ force: true });
  },

  confirmDelete() {
    cy.get(this.selectors.confirmDeleteButton).first().click({ force: true });
  },

  cancelDelete() {
    cy.contains("button", "Cancel", { timeout: 10000 }).click({ force: true });
  },

  edit(fromDescription, toDescription) {
    this.clickEdit(fromDescription);
    this.typeDescription(toDescription);
    this.clickUpdate();
    this.dismissAddAnotherRecordPromptIfPresent();
    cy.get(this.selectors.pageMarker, { timeout: 15000 }).should("be.visible");
  },

  delete(description) {
    this.clickDelete(description);
    this.confirmDelete();
  },

  assertValidationMessage(message) {
    cy.get(this.selectors.validationMessage, { timeout: 10000 }).should(
      "contain.text",
      message,
    );
  },

  assertDuplicateMessage(message) {
    cy.get(this.selectors.duplicateMessage, { timeout: 10000 }).should(
      "contain.text",
      message,
    );
  },

  assertMaxLengthMessage(message) {
    cy.get(this.selectors.maxLengthMessage, { timeout: 10000 }).should(
      "contain.text",
      message,
    );
  },

  assertSpecialCharMessage(message) {
    cy.get(this.selectors.specialCharMessage, { timeout: 10000 }).should(
      "contain.text",
      message,
    );
  },
};
