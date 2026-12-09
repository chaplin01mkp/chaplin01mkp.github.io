"use strict";

const FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycbwNSO0hbd09AicYLzcf8JJrEIhRsI8HlVEWcv-GDU_RlsdeiuzTlZL_oNYNDySyaRO3/exec";
const RECONCILIATION_TOLERANCE = 100;

const fieldMap = {
  branch: ["branch", "122330299"],
  administrator: ["administrator", "2112292342"],
  adminType: ["admin-type", "254166831"],
  services: ["services", "917932260"],
  retail: ["retail", "64237524"],
  beverages: ["beverages", "297324062"],
  tips: ["tips", "1137527693"],
  cash: ["cash", "1651387642"],
  clientTransfers: ["client-transfers", "611022667"],
  totalTransferred: ["total-transferred", "288290073"],
  cardSplit: ["card-split", "592351809"],
  tipsTransfer: ["tips-transfer", "1193271015"],
  otherReceipts: ["other-receipts", "2025133529"],
  barberPayroll: ["barber-payroll", "234096887"],
  adminPayment: ["admin-payment", "732285723"],
  managerPayment: ["manager-payment", "1492591162"],
  cleaning: ["cleaning", "1918861048"],
  expensesIncurred: ["expenses-incurred", "2016262522"],
  newExpensesPaid: ["new-expenses-paid", "599385646"],
  newPayable: ["new-payable", "490531636"],
  payableDetails: ["payable-details", "663989835"],
  priorPayablePaid: ["prior-payable-paid", "1083262078"],
  priorPayableSource: ["prior-payable-source", "1992729858"],
  cashBalance: ["cash-balance", "1070607434"],
  comment: ["comment", "1504088280"],
};

const reportLabels = {
  date: "Дата",
  branch: "Филиал",
  administrator: "Администратор",
  adminType: "Тип администратора",
  services: "Выручка услуг",
  retail: "Продажа косметики",
  beverages: "Напитки",
  cash: "Наличные от клиентов",
  clientTransfers: "Переводы клиентов мастерам",
  certificatePayment: "Оплата сертификатом",
  totalTransferred: "Мастера перевели бизнесу",
  cards: "Карты бизнеса",
  cardSplit: "Разбивка по картам",
  otherReceipts: "Другие поступления",
  benefits: "Льготные клиенты",
  barberPayroll: "ЗП мастеров",
  barberPayrollCash: "ЗП мастеров — наличными",
  barberPayrollCard: "ЗП мастеров — картой",
  barberPayrollCardDetails: "Карта выплаты ЗП мастеров",
  adminPayment: "Выплата за админские обязанности",
  adminPaymentCash: "Админские — наличными",
  adminPaymentCard: "Админские — картой",
  adminPaymentCardDetails: "Карта выплаты админских",
  managerPayment: "Выплата управляющему",
  managerPaymentCash: "Управляющему — наличными",
  managerPaymentCard: "Управляющему — картой",
  managerPaymentCardDetails: "Карта выплаты управляющему",
  cleaning: "Уборка",
  expensesIncurred: "Расходы возникли сегодня",
  expenseDetails: "На что потрачено",
  newExpensesPaid: "Новые расходы оплачены сегодня",
  newExpensesCash: "Новые расходы — наличными",
  newExpensesCard: "Новые расходы — картой",
  newExpensesCardDetails: "Карта оплаты новых расходов",
  newPayable: "Осталось оплатить позже",
  payableDetails: "Кому и за что должны",
  priorPayablePaid: "Оплачено по старым долгам",
  priorPayableDetails: "Кому и за какой старый долг",
  priorPayableSource: "Источник оплаты старого долга",
  cashBalance: "Остаток наличных",
  comment: "Комментарий",
};

const amountKeys = new Set([
  "services", "retail", "beverages", "tips", "cash", "clientTransfers", "certificatePayment",
  "totalTransferred", "tipsTransfer", "otherReceipts", "barberPayroll",
  "barberPayrollCash", "barberPayrollCard", "adminPayment", "adminPaymentCash",
  "adminPaymentCard", "managerPayment", "managerPaymentCash", "managerPaymentCard",
  "cleaning", "expensesIncurred", "newExpensesPaid", "newExpensesCash",
  "newExpensesCard", "newPayable", "priorPayablePaid", "cashBalance",
]);

const closingForm = document.getElementById("closing-form");
const formScreen = document.getElementById("form-screen");
const successScreen = document.getElementById("success-screen");
const administrator = document.getElementById("administrator");
const otherAdministrator = document.getElementById("other-administrator");
const managerWorked = document.getElementById("manager-worked");
const managerSourceFields = document.querySelectorAll(".manager-source-field");
const managerPayment = document.getElementById("manager-payment");
const barberPayroll = document.getElementById("barber-payroll");
const totalTransferred = document.getElementById("total-transferred");
const businessCardsField = document.getElementById("business-cards-field");
const cardSplitField = document.getElementById("card-split-field");
const cardSplitInput = document.getElementById("card-split");
const otherReceiptsAnswer = document.getElementById("other-receipts-answer");
const otherReceiptsField = document.getElementById("other-receipts-field");
const otherReceipts = document.getElementById("other-receipts");
const newPayableAnswer = document.getElementById("new-payable-answer");
const newPayableFields = document.querySelectorAll(".new-payable-field");
const priorPayableAnswer = document.getElementById("prior-payable-answer");
const priorPayableFields = document.querySelectorAll(".prior-payable-field");
const barberPayrollCash = document.getElementById("barber-payroll-cash");
const barberPayrollCard = document.getElementById("barber-payroll-card");
const barberPayrollCardDetails = document.getElementById("barber-payroll-card-details");
const adminPaymentCash = document.getElementById("admin-payment-cash");
const adminPaymentCard = document.getElementById("admin-payment-card");
const adminPaymentCardDetails = document.getElementById("admin-payment-card-details");
const managerPaymentCash = document.getElementById("manager-payment-cash");
const managerPaymentCard = document.getElementById("manager-payment-card");
const managerPaymentCardDetails = document.getElementById("manager-payment-card-details");
const newExpensesCash = document.getElementById("new-expenses-cash");
const newExpensesCard = document.getElementById("new-expenses-card");
const newExpensesCardDetails = document.getElementById("new-expenses-card-details");
const expensesIncurred = document.getElementById("expenses-incurred");
const expenseDetails = document.getElementById("expense-details");
const newPayable = document.getElementById("new-payable");
const payableDetails = document.getElementById("payable-details");
const priorPayablePaid = document.getElementById("prior-payable-paid");
const priorPayableDetails = document.getElementById("prior-payable-details");
const priorPayableSource = document.getElementById("prior-payable-source");
const benefitsAnswer = document.getElementById("benefits-answer");
const benefitsPanel = document.getElementById("benefits-panel");
const benefitsList = document.getElementById("benefits-list");
const addBenefitButton = document.getElementById("add-benefit");
const cardsHint = document.getElementById("cards-hint");
const submitButton = document.getElementById("submit-button");
const errorMessage = document.getElementById("error-message");
const formStatusText = document.getElementById("form-status-text");
const targetFrame = document.getElementById("google-form-target");
let selectedCards = [];
let submissionStarted = false;
let submittedAnswers = null;
let benefitCounter = 0;
let activeTransport = null;
let submissionTimeoutId = null;
let submissionNonce = null;

const now = new Date();
const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
document.getElementById("closing-date").value = localDate;

document.querySelectorAll("#branch-options button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("#branch-options button").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    document.getElementById("branch").value = button.dataset.value;
    clearFieldError(document.getElementById("branch-options"));
    updateFormStatus();
  });
});

function fieldContainer(element) {
  return element?.closest(".field") || element?.parentElement || null;
}

function clearFieldError(element) {
  const container = fieldContainer(element);
  container?.classList.remove("has-error");
  container?.querySelectorAll(".inline-error").forEach((item) => item.remove());
}

function showFieldError(message, element) {
  document.querySelectorAll(".field.has-error").forEach((item) => item.classList.remove("has-error"));
  document.querySelectorAll(".inline-error").forEach((item) => item.remove());
  const container = fieldContainer(element);
  container?.classList.add("has-error");
  if (container) {
    const hint = document.createElement("p");
    hint.className = "inline-error";
    hint.textContent = message;
    container.appendChild(hint);
  }
  errorMessage.textContent = message;
  errorMessage.classList.remove("is-hidden");
  (container || element).scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => element?.focus?.({ preventScroll: true }), 250);
  return false;
}

function controlLabel(element) {
  return fieldContainer(element)?.querySelector(".field-label")?.textContent.replace("*", "").trim() || "обязательное поле";
}

function remainingRequiredCount() {
  let count = document.getElementById("branch").value ? 0 : 1;
  [...closingForm.elements].forEach((element) => {
    if (!element.required || element.id === "branch" || element.disabled || element.closest(".is-hidden")) return;
    if (!element.validity.valid) count += 1;
  });
  if (isPositive(totalTransferred.value) && selectedCards.length === 0) count += 1;
  return count;
}

function updateFormStatus() {
  const count = remainingRequiredCount();
  const status = formStatusText?.parentElement;
  if (!formStatusText || !status) return;
  status.classList.toggle("is-ready", count === 0);
  formStatusText.textContent = count === 0
    ? "Обязательные поля заполнены — можно отправлять"
    : `Осталось заполнить: ${count}. Нажмите «Отправить» — покажу первое место.`;
}

function validateRequiredFields() {
  const branch = document.getElementById("branch");
  if (!branch.value) return showFieldError("Нажмите «Димитрова» или «Пролетарская».", document.getElementById("branch-options"));

  const invalid = [...closingForm.elements].find((element) =>
    element.required && element.id !== "branch" && !element.disabled && !element.closest(".is-hidden") && !element.validity.valid
  );
  if (invalid) {
    const action = invalid.tagName === "SELECT" ? "Выберите значение" : "Заполните поле";
    return showFieldError(`${action} «${controlLabel(invalid)}».`, invalid);
  }

  if (isPositive(totalTransferred.value) && selectedCards.length === 0) {
    cardsHint.classList.remove("is-hidden");
    return showFieldError("Выберите карту бизнеса, на которую поступил перевод.", document.getElementById("cards"));
  }
  return true;
}

document.querySelectorAll("#cards .chip").forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;
    if (selectedCards.includes(value)) {
      selectedCards = selectedCards.filter((item) => item !== value);
      button.classList.remove("selected");
      button.querySelector("span").textContent = "+";
    } else {
      selectedCards.push(value);
      button.classList.add("selected");
      button.querySelector("span").textContent = "✓";
    }
    cardsHint.classList.toggle("is-hidden", selectedCards.length > 0);
    clearFieldError(document.getElementById("cards"));
    updateFormStatus();
  });
});

function syncBenefitType(card) {
  const type = card.querySelector(".benefit-type").value;
  const discountField = card.querySelector(".benefit-discount-field");
  const discountInput = card.querySelector(".benefit-discount");
  const isDiscount = type === "Скидка";
  discountField.classList.toggle("is-hidden", !isDiscount);
  discountInput.required = isDiscount;
  if (!isDiscount) discountInput.value = "";
  calculateBenefitPayment(card);
}

function calculateBenefitPayment(card) {
  const listPrice = Number(card.querySelector(".benefit-list-price").value);
  const type = card.querySelector(".benefit-type").value;
  const discount = Number(card.querySelector(".benefit-discount").value);
  const payment = type === "Скидка" && Number.isFinite(listPrice) && Number.isFinite(discount)
    ? Math.round(listPrice * (1 - discount / 100) * 100) / 100
    : 0;
  card.querySelector(".benefit-payment").value = Math.max(0, payment).toFixed(2);
}

function syncBenefitBasis(card) {
  const basis = card.querySelector(".benefit-basis").value;
  const month = card.querySelector(".benefit-month");
  const note = card.querySelector(".benefit-limit-note");
  const isOwnerDecision = basis === "Решение собственника";
  month.disabled = isOwnerDecision;
  month.required = !isOwnerDecision;
  if (isOwnerDecision) month.value = "";
  note.classList.toggle("is-hidden", !isOwnerDecision);
}

function addBenefit() {
  if (!benefitsList) return;
  benefitCounter += 1;
  const card = document.createElement("article");
  card.className = "benefit-card";
  card.innerHTML = `
    <div class="benefit-card-header">
      <strong>Льготный клиент <span class="benefit-number"></span></strong>
      <button class="benefit-remove" type="button">Удалить</button>
    </div>
    <div class="benefit-grid">
      <label class="field"><span class="field-label">Барбер<b>*</b></span><span class="field-english">Barber</span><input class="benefit-barber" type="text" required /></label>
      <label class="field"><span class="field-label">Клиент<b>*</b></span><span class="field-english">Client name</span><input class="benefit-client" type="text" required /></label>
      <label class="field"><span class="field-label">Телефон клиента<b>*</b></span><span class="field-english">Client phone</span><input class="benefit-phone" type="tel" inputmode="tel" required /></label>
      <label class="field"><span class="field-label">Тип льготы<b>*</b></span><span class="field-english">Benefit type</span><select class="benefit-type" required><option>Скидка</option><option>Бесплатник</option><option>Бесплатник-родственник</option></select></label>
      <label class="field amount-field benefit-discount-field"><span class="field-label">Размер скидки<b>*</b></span><span class="field-english">Discount percent</span><span class="amount-wrap"><input class="benefit-discount" type="number" min="0.01" max="100" step="0.01" required /><i>%</i></span></label>
      <label class="field amount-field"><span class="field-label">Полная стоимость по прайсу<b>*</b></span><span class="field-english">List price, RUB</span><span class="amount-wrap"><input class="benefit-list-price" type="number" min="0.01" step="0.01" required /><i>₽</i></span></label>
      <label class="field amount-field"><span class="field-label">Фактически оплатил клиент</span><span class="field-english">Calculated automatically</span><span class="amount-wrap"><input class="benefit-payment" type="number" value="0.00" readonly /><i>₽</i></span></label>
      <label class="field"><span class="field-label">Основание<b>*</b></span><span class="field-english">Benefit basis</span><select class="benefit-basis" required><option>Лимит барбера</option><option>Решение собственника</option></select></label>
      <label class="field"><span class="field-label">Месяц списания лимита<b>*</b></span><span class="field-english">Current or next month only</span><select class="benefit-month" required><option value="">Выберите месяц</option><option>Текущий месяц</option><option>Следующий месяц</option></select><span class="benefit-limit-note is-hidden">По решению собственника лимит барбера не расходуется.</span></label>
      <label class="field full-width"><span class="field-label">Комментарий</span><span class="field-english">Services or important details · optional</span><textarea class="benefit-comment" rows="2" placeholder="Например: стрижка + борода"></textarea></label>
    </div>
  `;
  card.querySelector(".benefit-number").textContent = benefitCounter;
  card.querySelector(".benefit-remove").addEventListener("click", () => card.remove());
  card.querySelector(".benefit-type").addEventListener("change", () => syncBenefitType(card));
  card.querySelector(".benefit-discount").addEventListener("input", () => calculateBenefitPayment(card));
  card.querySelector(".benefit-list-price").addEventListener("input", () => calculateBenefitPayment(card));
  card.querySelector(".benefit-basis").addEventListener("change", () => syncBenefitBasis(card));
  benefitsList.appendChild(card);
  syncBenefitType(card);
  syncBenefitBasis(card);
}

function syncBenefitsVisibility() {
  if (!benefitsAnswer || !benefitsPanel || !benefitsList) return;
  const hasBenefits = benefitsAnswer.value === "Да";
  benefitsPanel.classList.toggle("is-hidden", !hasBenefits);
  if (hasBenefits && benefitsList.children.length === 0) addBenefit();
  if (!hasBenefits) benefitsList.replaceChildren();
}

function ensureBenefitRows() {
  if (benefitsAnswer && benefitsAnswer.value === "Да" && benefitsList.children.length === 0) addBenefit();
}

function getBenefits() {
  if (!benefitsAnswer || benefitsAnswer.value !== "Да") return [];
  return [...benefitsList.querySelectorAll(".benefit-card")].map((card) => {
    const basis = card.querySelector(".benefit-basis").value;
    return {
      barber: card.querySelector(".benefit-barber").value.trim(),
      client: card.querySelector(".benefit-client").value.trim(),
      phone: card.querySelector(".benefit-phone").value.trim(),
      type: card.querySelector(".benefit-type").value,
      listPrice: card.querySelector(".benefit-list-price").value,
      payment: card.querySelector(".benefit-payment").value,
      basis,
      month: basis === "Решение собственника" ? "Не списывается" : card.querySelector(".benefit-month").value,
      comment: card.querySelector(".benefit-comment").value.trim(),
    };
  });
}

function formatBenefits(benefits) {
  if (!benefits || benefits.length === 0) return "Не было";
  return benefits.map((item, index) => [
    (index + 1) + ". Барбер: " + item.barber,
    "клиент: " + item.client,
    "телефон: " + item.phone,
    "тип: " + item.type,
    "прайс: " + formatValue("services", item.listPrice),
    "оплата: " + formatValue("services", item.payment),
    "основание: " + item.basis,
    "месяц: " + item.month,
    "комментарий: " + (item.comment || "—"),
  ].join("; ")).join("\n");
}

if (benefitsAnswer) {
  benefitsAnswer.addEventListener("change", syncBenefitsVisibility);
  addBenefitButton.addEventListener("click", addBenefit);
  syncBenefitsVisibility();
}

administrator.addEventListener("change", () => {
  const isOther = administrator.value === "Другой";
  otherAdministrator.classList.toggle("is-hidden", !isOther);
  otherAdministrator.required = isOther;
  clearFieldError(administrator);
  updateFormStatus();
});

function syncManagerVisibility() {
  const active = managerWorked.value === "Да";
  managerSourceFields.forEach((field) => field.classList.toggle("is-hidden", !active));
  managerPayment.required = active;
  if (!active) {
    managerPayment.value = "0";
    managerPaymentCash.value = "0";
    managerPaymentCard.value = "0";
    managerPaymentCardDetails.value = "";
  }
}

function isPositive(value) {
  return Number(String(value).replace(",", ".")) > 0;
}

function numberValue(value) {
  const number = Number(String(value).replace(",", "."));
  return Number.isFinite(number) ? number : 0;
}

function syncBarberPayrollTotal() {
  const total = numberValue(barberPayrollCash.value) + numberValue(barberPayrollCard.value);
  barberPayroll.value = total.toFixed(2);
}

function syncBusinessTransferVisibility() {
  const hasTransfer = isPositive(totalTransferred.value);
  businessCardsField.classList.toggle("is-hidden", !hasTransfer);
  cardSplitField.classList.toggle("is-hidden", !hasTransfer);
  cardSplitInput.required = hasTransfer;
  if (!hasTransfer) {
    selectedCards = [];
    document.querySelectorAll("#cards .chip").forEach((button) => {
      button.classList.remove("selected");
      button.querySelector("span").textContent = "+";
    });
    cardSplitInput.value = "";
    cardsHint.classList.add("is-hidden");
  }
}

function syncOtherReceiptsVisibility() {
  const hasOtherReceipts = otherReceiptsAnswer.value === "Да";
  otherReceiptsField.classList.toggle("is-hidden", !hasOtherReceipts);
  otherReceipts.required = hasOtherReceipts;
  otherReceipts.min = hasOtherReceipts ? "0.01" : "0";
  if (!hasOtherReceipts) otherReceipts.value = "0";
}

const paymentSourceGroups = [
  {
    label: "ЗП мастеров",
    total: barberPayroll,
    cash: barberPayrollCash,
    card: barberPayrollCard,
    details: barberPayrollCardDetails,
    requiredMark: document.getElementById("barber-payroll-card-details-required"),
  },
  {
    label: "админские обязанности",
    total: document.getElementById("admin-payment"),
    cash: adminPaymentCash,
    card: adminPaymentCard,
    details: adminPaymentCardDetails,
    requiredMark: document.getElementById("admin-payment-card-details-required"),
  },
  {
    label: "выплата управляющему",
    total: managerPayment,
    cash: managerPaymentCash,
    card: managerPaymentCard,
    details: managerPaymentCardDetails,
    requiredMark: document.getElementById("manager-payment-card-details-required"),
    active: () => managerWorked.value === "Да",
  },
  {
    label: "новые расходы",
    total: document.getElementById("new-expenses-paid"),
    cash: newExpensesCash,
    card: newExpensesCard,
    details: newExpensesCardDetails,
    requiredMark: document.getElementById("new-expenses-card-details-required"),
  },
];

function syncPaymentSourceRequirements() {
  paymentSourceGroups.forEach((group) => {
    const active = group.active ? group.active() : true;
    const needsDetails = active && isPositive(group.card.value);
    group.details.required = needsDetails;
    group.requiredMark.classList.toggle("is-hidden", !needsDetails);
  });
}

function validatePaymentBreakdowns() {
  for (const group of paymentSourceGroups) {
    if (group.active && !group.active()) continue;
    const total = numberValue(group.total.value);
    const split = numberValue(group.cash.value) + numberValue(group.card.value);
    if (Math.abs(total - split) > 0.01) {
      return showFieldError(`Проверьте «${group.label}»: наличные + карта должны равняться общей сумме ${new Intl.NumberFormat("ru-RU").format(total)} ₽.`, group.cash);
    }
  }
  return true;
}

function validateShiftReconciliation() {
  const expectedRevenue =
    numberValue(document.getElementById("services").value) +
    numberValue(document.getElementById("retail").value) +
    numberValue(document.getElementById("beverages").value);
  const clientPayments =
    numberValue(document.getElementById("cash").value) +
    numberValue(document.getElementById("client-transfers").value) +
    numberValue(document.getElementById("certificate-payment").value);
  const variance = clientPayments - expectedRevenue;

  if (Math.abs(variance) > RECONCILIATION_TOLERANCE) {
    return showFieldError(`Проверьте оплату клиентов: наличные + переводы + сертификат отличаются от выручки услуг, косметики и напитков на ${new Intl.NumberFormat("ru-RU").format(Math.abs(variance))} ₽. Допустимо не более ${RECONCILIATION_TOLERANCE} ₽.`, document.getElementById("cash"));
  }

  const clientTransfersAmount = numberValue(document.getElementById("client-transfers").value);
  const businessTransferAmount = numberValue(document.getElementById("total-transferred").value);
  if (businessTransferAmount > clientTransfersAmount) {
    return showFieldError("Проверьте переводы: мастера не могут перевести бизнесу больше, чем получили переводами от клиентов.", document.getElementById("total-transferred"));
  }

  return true;
}

function syncConditionalRequirements() {
  const needsExpenseDetails = isPositive(expensesIncurred.value);
  const hasNewPayable = newPayableAnswer.value === "Да";
  const hasPriorPayable = priorPayableAnswer.value === "Да";

  newPayableFields.forEach((field) => field.classList.toggle("is-hidden", !hasNewPayable));
  priorPayableFields.forEach((field) => field.classList.toggle("is-hidden", !hasPriorPayable));

  newPayable.required = hasNewPayable;
  newPayable.min = hasNewPayable ? "0.01" : "0";
  priorPayablePaid.min = hasPriorPayable ? "0.01" : "0";
  payableDetails.required = hasNewPayable && isPositive(newPayable.value);
  priorPayablePaid.required = hasPriorPayable;
  priorPayableDetails.required = hasPriorPayable && isPositive(priorPayablePaid.value);
  priorPayableSource.required = hasPriorPayable;
  expenseDetails.required = needsExpenseDetails;

  if (!hasNewPayable) {
    newPayable.value = "0";
    payableDetails.value = "";
  }
  if (!hasPriorPayable) {
    priorPayablePaid.value = "0";
    priorPayableDetails.value = "";
    priorPayableSource.value = "Не было";
  }

  document.getElementById("expense-details-required").classList.toggle("is-hidden", !needsExpenseDetails);
  document.getElementById("payable-details-required").classList.toggle("is-hidden", !payableDetails.required);
  document.getElementById("prior-payable-details-required").classList.toggle("is-hidden", !priorPayableDetails.required);
}

[expensesIncurred, newPayable, priorPayablePaid].forEach((input) => {
  input.addEventListener("input", syncConditionalRequirements);
});
newPayableAnswer.addEventListener("change", syncConditionalRequirements);
priorPayableAnswer.addEventListener("change", syncConditionalRequirements);
otherReceiptsAnswer.addEventListener("change", syncOtherReceiptsVisibility);
managerWorked.addEventListener("change", () => {
  syncManagerVisibility();
  syncPaymentSourceRequirements();
});
totalTransferred.addEventListener("input", syncBusinessTransferVisibility);
[barberPayrollCash, barberPayrollCard].forEach((input) => {
  input.addEventListener("input", () => {
    syncBarberPayrollTotal();
    syncPaymentSourceRequirements();
  });
});
paymentSourceGroups.forEach((group) => {
  [group.total, group.cash, group.card, group.details].forEach((input) => {
    input.addEventListener("input", syncPaymentSourceRequirements);
  });
});
syncBarberPayrollTotal();
syncBusinessTransferVisibility();
syncOtherReceiptsVisibility();
syncConditionalRequirements();
syncManagerVisibility();
syncPaymentSourceRequirements();

closingForm.addEventListener("input", (event) => {
  clearFieldError(event.target);
  errorMessage.classList.add("is-hidden");
  updateFormStatus();
});
closingForm.addEventListener("change", (event) => {
  clearFieldError(event.target);
  updateFormStatus();
});
closingForm.addEventListener("invalid", (event) => event.preventDefault(), true);
updateFormStatus();

function getAnswers() {
  const answers = {};
  for (const [key, [elementId]] of Object.entries(fieldMap)) {
    answers[key] = document.getElementById(elementId).value;
  }
  answers.date = document.getElementById("closing-date").value;
  answers.administrator = administrator.value === "Другой"
    ? otherAdministrator.value.trim()
    : administrator.value;
  answers.cards = [...selectedCards];
  answers.email = document.getElementById("email").value.trim();
  answers.certificatePayment = document.getElementById("certificate-payment").value;
  answers.expenseDetails = expenseDetails.value.trim();
  answers.priorPayableDetails = priorPayableDetails.value.trim();
  answers.barberPayrollCash = barberPayrollCash.value;
  answers.barberPayrollCard = barberPayrollCard.value;
  answers.barberPayrollCardDetails = barberPayrollCardDetails.value.trim();
  answers.adminPaymentCash = adminPaymentCash.value;
  answers.adminPaymentCard = adminPaymentCard.value;
  answers.adminPaymentCardDetails = adminPaymentCardDetails.value.trim();
  answers.managerWorked = managerWorked.value;
  answers.managerPaymentCash = managerPaymentCash.value;
  answers.managerPaymentCard = managerPaymentCard.value;
  answers.managerPaymentCardDetails = managerPaymentCardDetails.value.trim();
  answers.newExpensesCash = newExpensesCash.value;
  answers.newExpensesCard = newExpensesCard.value;
  answers.newExpensesCardDetails = newExpensesCardDetails.value.trim();
  if (answers.managerWorked !== "Да") {
    answers.managerPayment = "0";
    answers.managerPaymentCash = "0";
    answers.managerPaymentCard = "0";
    answers.managerPaymentCardDetails = "";
  }
  answers.benefits = getBenefits();
  return answers;
}

function buildStructuredComment(answers) {
  return [
    `ЗП мастеров источник: наличные=${numberValue(answers.barberPayrollCash)}; карта=${numberValue(answers.barberPayrollCard)}; карты=${answers.barberPayrollCardDetails || "—"}`,
    `Админские источник: наличные=${numberValue(answers.adminPaymentCash)}; карта=${numberValue(answers.adminPaymentCard)}; карты=${answers.adminPaymentCardDetails || "—"}`,
    `Светлана источник: наличные=${numberValue(answers.managerPaymentCash)}; карта=${numberValue(answers.managerPaymentCard)}; карты=${answers.managerPaymentCardDetails || "—"}`,
    `Новые расходы источник: наличные=${numberValue(answers.newExpensesCash)}; карта=${numberValue(answers.newExpensesCard)}; карты=${answers.newExpensesCardDetails || "—"}`,
    `Расходы: ${answers.expenseDetails || "—"}`,
    `Старый долг: ${answers.priorPayableDetails || "—"}`,
    `Льготные клиенты:\n${formatBenefits(answers.benefits)}`,
    `Комментарий: ${answers.comment || "—"}`,
  ].join("\n");
}

function addHiddenInput(form, name, value) {
  const input = document.createElement("input");
  input.type = "hidden";
  input.name = name;
  input.value = String(value);
  form.appendChild(input);
}

function sendToGoogle(answers) {
  submissionNonce = submissionNonce || (
    globalThis.crypto?.randomUUID?.() ||
    `closing-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
  const transport = document.createElement("form");
  transport.method = "POST";
  transport.action = FORM_ENDPOINT;
  transport.target = "google-form-target";
  transport.style.display = "none";

  const [year, month, day] = answers.date.split("-");
  addHiddenInput(transport, "entry.1115287526_year", year);
  addHiddenInput(transport, "entry.1115287526_month", String(Number(month)));
  addHiddenInput(transport, "entry.1115287526_day", String(Number(day)));

  for (const [key, [, entryId]] of Object.entries(fieldMap)) {
    const value = key === "comment" ? buildStructuredComment(answers) : answers[key];
    addHiddenInput(transport, `entry.${entryId}`, value);
  }
  answers.cards.forEach((card) => addHiddenInput(transport, "entry.69256334", card));
  addHiddenInput(transport, "formType", "closing");
  addHiddenInput(transport, "nonce", submissionNonce);
  addHiddenInput(transport, "email", answers.email);
  addHiddenInput(transport, "certificatePayment", answers.certificatePayment);
  addHiddenInput(transport, "entry.1591994395", answers.managerWorked);
  addHiddenInput(transport, "fvv", "1");
  addHiddenInput(transport, "pageHistory", "0");
  addHiddenInput(transport, "submissionTimestamp", "-1");

  document.body.appendChild(transport);
  activeTransport = transport;
  submissionStarted = true;
  transport.submit();

  submissionTimeoutId = window.setTimeout(() => {
    if (!submissionStarted) return;
    submissionStarted = false;
    activeTransport?.remove();
    activeTransport = null;
    submitButton.disabled = false;
    submitButton.textContent = "Отправить отчёт";
    errorMessage.textContent = "Сервер не подтвердил сохранение. Проверьте интернет и попробуйте ещё раз.";
    errorMessage.classList.remove("is-hidden");
  }, 25000);
}

closingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  errorMessage.classList.add("is-hidden");

  syncConditionalRequirements();
  syncPaymentSourceRequirements();
  ensureBenefitRows();
  updateFormStatus();
  if (!validateRequiredFields()) return;
  if (!validatePaymentBreakdowns()) return;
  if (!validateShiftReconciliation()) return;
  if (!navigator.onLine) {
    errorMessage.textContent = "Нет подключения к интернету. Подключитесь и нажмите «Отправить отчёт» ещё раз.";
    errorMessage.classList.remove("is-hidden");
    return;
  }

  submittedAnswers = getAnswers();
  submitButton.disabled = true;
  submitButton.textContent = "Сохраняю…";
  sendToGoogle(submittedAnswers);
});

window.addEventListener("message", (event) => {
  const trustedOrigin =
    event.origin === "https://script.google.com" ||
    event.origin === "https://script.googleusercontent.com" ||
    /^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/.test(event.origin);
  const data = event.data;
  if (!trustedOrigin || !submissionStarted || !submittedAnswers) return;
  if (!data || data.source !== "chaplin-closing" || data.nonce !== submissionNonce) return;

  submissionStarted = false;
  if (submissionTimeoutId) window.clearTimeout(submissionTimeoutId);
  submissionTimeoutId = null;
  activeTransport?.remove();
  activeTransport = null;

  if (data.status !== "ok") {
    submitButton.disabled = false;
    submitButton.textContent = "Отправить отчёт";
    errorMessage.textContent = data.message || "Отчёт не сохранился. Попробуйте ещё раз.";
    errorMessage.classList.remove("is-hidden");
    return;
  }
  showSuccess(submittedAnswers);
});

function formatValue(key, value) {
  if (key === "benefits") return formatBenefits(value);
  if (Array.isArray(value)) return value.join(", ") || "—";
  if (amountKeys.has(key)) {
    const number = Number(String(value).replace(",", "."));
    return Number.isFinite(number) ? `${new Intl.NumberFormat("ru-RU").format(number)} ₽` : value;
  }
  return value || "—";
}

function buildReport(answers) {
  const rows = Object.entries(reportLabels)
    .filter(([key]) => !key.startsWith("managerPayment") || isPositive(answers.managerPayment))
    .filter(([key]) => key !== "managerPaymentCardDetails" || isPositive(answers.managerPaymentCard))
    .map(([key, label]) => `${label}: ${formatValue(key, answers[key])}`);
  return ["CHAPLIN — ЗАКРЫТИЕ СМЕНЫ", ...rows, "", "Отчёт отправлен ✓"].join("\n");
}

function showSuccess(answers) {
  document.getElementById("report-preview").textContent = buildReport(answers);
  formScreen.classList.add("is-hidden");
  successScreen.classList.remove("is-hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("copy-button").addEventListener("click", async () => {
  const button = document.getElementById("copy-button");
  await navigator.clipboard.writeText(document.getElementById("report-preview").textContent);
  button.textContent = "Скопировано ✓";
});

document.getElementById("reset-button").addEventListener("click", () => {
  window.location.reload();
});

