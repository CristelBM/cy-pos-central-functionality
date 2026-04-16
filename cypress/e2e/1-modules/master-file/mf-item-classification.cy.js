import fixtureData from "../../../fixtures/generated/pos-central-data.json";
import { ItemClassificationPage } from "../../../support/pages/ItemClassificationPage";

const {
  pageLoaditemClass = [],
  additemClass = [],
  edititemClass = [],
  deleteitemClass = [],
  validationitemClass = [],
  duplicateitemClass = [],
  spacesOnlyitemClass = [],
  maxLengthitemClass = [],
  editToDuplicateitemClass = [],
  specialCharsitemClass = [],
} = fixtureData;

const openModule = () => {
  ItemClassificationPage.open();
  ItemClassificationPage.assertPageLoaded();
};

const createItem = (description) => {
  ItemClassificationPage.add(description);
  ItemClassificationPage.assertRowExists(description);
};

const openAddFormAndSave = (description = "") => {
  ItemClassificationPage.clickAdd();
  ItemClassificationPage.typeDescription(description);
  ItemClassificationPage.clickSave();
};

describe("Item Classification Module", { testIsolation: false }, () => {
  before(() => {
    cy.traccLogin();
  });

  beforeEach(() => {
    openModule();
  });

  describe("Page load", () => {
    pageLoaditemClass.forEach(({ testCaseId, description }) => {
      it(`[${testCaseId}] ${description}`, () => {
        ItemClassificationPage.assertPageLoaded();
      });
    });
  });

  describe("Add", () => {
    additemClass.forEach(({ testCaseId, description, itemClassDesc }) => {
      it(`[${testCaseId}] ${description}`, () => {
        createItem(itemClassDesc);
      });
    });

    validationitemClass.forEach(
      ({ testCaseId, description, requireditemClassDescMessage }) => {
        it(`[${testCaseId}] ${description}`, () => {
          openAddFormAndSave();
          ItemClassificationPage.assertValidationMessage(
            requireditemClassDescMessage,
          );
        });
      },
    );

    spacesOnlyitemClass.forEach(
      ({
        testCaseId,
        description,
        itemClassDesc,
        requireditemClassDescMessage,
      }) => {
        it(`[${testCaseId}] ${description}`, () => {
          openAddFormAndSave(itemClassDesc);
          ItemClassificationPage.assertValidationMessage(
            requireditemClassDescMessage,
          );
        });
      },
    );

    duplicateitemClass.forEach(
      ({ testCaseId, description, itemClassDesc, duplicateMessage }) => {
        it(`[${testCaseId}] ${description}`, () => {
          createItem(itemClassDesc);
          ItemClassificationPage.add(itemClassDesc);
          ItemClassificationPage.assertDuplicateMessage(duplicateMessage);
        });
      },
    );

    maxLengthitemClass.forEach(
      ({ testCaseId, description, itemClassDesc, maxLengthMessage }) => {
        it(`[${testCaseId}] ${description}`, () => {
          openAddFormAndSave(itemClassDesc);
          ItemClassificationPage.assertMaxLengthMessage(maxLengthMessage);
        });
      },
    );

    specialCharsitemClass.forEach(
      ({ testCaseId, description, itemClassDesc, errorMessage }) => {
        it(`[${testCaseId}] ${description}`, () => {
          openAddFormAndSave(itemClassDesc);
          ItemClassificationPage.assertSpecialCharMessage(errorMessage);
        });
      },
    );
  });

  describe("Edit", () => {
    edititemClass.forEach(
      ({ testCaseId, description, origitemClassDesc, updateitemClassDesc }) => {
        it(`[${testCaseId}] ${description}`, () => {
          createItem(origitemClassDesc);
          ItemClassificationPage.edit(origitemClassDesc, updateitemClassDesc);
          ItemClassificationPage.assertRowExists(updateitemClassDesc);
          ItemClassificationPage.assertRowNotExists(origitemClassDesc);
        });
      },
    );

    editToDuplicateitemClass.forEach(
      ({
        testCaseId,
        description,
        firstitemClassDesc,
        seconditemClassDesc,
        duplicateMessage,
      }) => {
        it(`[${testCaseId}] ${description}`, () => {
          createItem(firstitemClassDesc);
          createItem(seconditemClassDesc);
          ItemClassificationPage.edit(firstitemClassDesc, seconditemClassDesc);
          ItemClassificationPage.assertDuplicateMessage(duplicateMessage);
        });
      },
    );
  });

  describe("Delete", () => {
    deleteitemClass.forEach(({ testCaseId, description, itemClassDesc }) => {
      it(`[${testCaseId}] ${description}`, () => {
        createItem(itemClassDesc);
        ItemClassificationPage.delete(itemClassDesc);
        ItemClassificationPage.assertRowNotExists(itemClassDesc);
      });
    });

    deleteitemClass.forEach(({ description, itemClassDesc }) => {
      it(
        `[POS-ITEMCLASS-027] should not delete when delete is cancelled — ${description}`,
        () => {
          createItem(itemClassDesc);
          ItemClassificationPage.clickDelete(itemClassDesc);
          ItemClassificationPage.cancelDelete();
          ItemClassificationPage.assertRowExists(itemClassDesc);
        },
      );
    });
  });
});
