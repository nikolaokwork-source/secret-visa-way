/*
 * НАЛАШТУВАННЯ САЙТУ — змінюйте лише цей файл.
 * Порожні значення ("") просто не показуються на сайті.
 */
window.SITE_CONFIG = {
  // Назва компанії (у логотипі, футері, темі листа із заявкою)
  brand: "Secret Visa Way",

  // Контакти — у міжнародному форматі
  phone: "",          // наприклад "+380501234567"
  telegram: "",       // нік без @, наприклад "visaway_ua"
  viber: "",          // номер, наприклад "+380501234567"
  whatsapp: "",       // номер, наприклад "+380501234567"
  email: "",          // наприклад "hello@visaway.com.ua"

  /*
   * ЗАЯВКИ В TELEGRAM (головний спосіб).
   * Вставте сюди URL вебзастосунку Google Apps Script (закінчується на /exec).
   * Інструкція — у файлі telegram-bridge/Code.gs.
   */
  telegramEndpoint: "https://script.google.com/macros/s/AKfycbwWJm8KirHFwMRqJIt1MggGBk6ogp5SAaY6K8EzCYSPzEf_KFLJrJVjIdYG0WGbHCYt/exec",

  /*
   * Запасний варіант — заявки на пошту.
   * Безкоштовний сервіс Web3Forms надсилає кожну заявку на вашу пошту:
   *   1) зайдіть на https://web3forms.com, введіть свою пошту → отримаєте Access Key;
   *   2) вставте його сюди.
   * Поки ключа немає, форма працює в демо-режимі (показує "дякуємо", але нікуди не надсилає).
   */
  web3formsKey: ""
};
