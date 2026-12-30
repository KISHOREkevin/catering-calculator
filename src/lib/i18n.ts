import type { UnitType } from "@/db/schema";

export type Locale = "en" | "ta";

export const CATEGORY_LABELS_TA: Record<string, string> = {
  // Ingredient categories
  "Grains & Pulses": "தானியங்கள் & பருப்புகள்",
  "Meat & Poultry": "இறைச்சி & கோழி",
  Seafood: "கடல் உணவு",
  "Vegetables & Herbs": "காய்கறிகள் & கீரைகள்",
  Dairy: "பால் பொருட்கள்",
  "Oils & Ghee": "எண்ணெய் & நெய்",
  "Spices & Masala": "மசாலா பொருட்கள்",
  "Dry Fruits & Nuts": "உலர் பழங்கள் & பருப்புகள்",
  Beverages: "பானங்கள்",
  "Bakery & Sweets": "பேக்கரி & இனிப்புகள்",
  Packaging: "பேக்கிங் பொருட்கள்",
  General: "பொது",
  // Food categories
  Starter: "ஸ்டார்டர்",
  "Main Course": "முக்கிய உணவு",
  "Biryani & Rice": "பிரியாணி & சாதம்",
  Bread: "ரொட்டி / பரோட்டா",
  "Side Dish & Raita": "துணை உணவு & ரைத்தா",
  Dessert: "இனிப்பு",
  Beverage: "பானம்",
  Breakfast: "காலை உணவு",
  Snacks: "சிற்றுண்டி",
};

// Friendly display translations for common/seeded catering items when viewing or printing in Tamil.
// Any custom item not listed here is displayed verbatim as entered by the user.
export const COMMON_ITEM_NAMES_TA: Record<string, string> = {
  // Seeded items
  "Basmati Rice": "பாஸ்மதி அரிசி",
  "Chicken (Curry Cut)": "சிக்கன் (குழம்பு துண்டுகள்)",
  Onion: "வெங்காயம்",
  Tomato: "தக்காளி",
  "Curd / Yogurt": "தயிர்",
  "Cooking Oil": "சமையல் எண்ணெய்",
  Ghee: "நெய்",
  "Biryani Masala": "பிரியாணி மசாலா",
  "Ginger Garlic Paste": "இஞ்சி பூண்டு விழுது",
  "Mint Leaves": "புதினா இலை",
  Cucumber: "வெள்ளரிக்காய்",
  "Full Cream Milk": "முழு கொழுப்பு பால்",
  Sugar: "சர்க்கரை",
  "Cashew Nuts": "முந்திரி பருப்பு",
  "Green Cardamom": "பச்சை ஏலக்காய்",
  "Boiled Egg": "வேகவைத்த முட்டை",
  "Chicken Dum Biryani": "சிக்கன் தம் பிரியாணி",
  "Onion Cucumber Raita": "வெங்காய வெள்ளரி ரைத்தா",
  "Rice Kheer (Payasam)": "அரிசி பாயசம்",
  // Common catering ingredients (case-insensitive match supported below)
  Rice: "அரிசி",
  "Sona Masoori Rice": "சோனா மசூரி அரிசி",
  "Ponni Rice": "பொன்னி அரிசி",
  "Seeraga Samba Rice": "சீரக சம்பா அரிசி",
  Salt: "உப்பு",
  Water: "தண்ணீர்",
  Milk: "பால்",
  Butter: "வெண்ணெய்",
  Paneer: "பனீர்",
  Egg: "முட்டை",
  Eggs: "முட்டைகள்",
  Chicken: "சிக்கன்",
  Mutton: "மட்டன்",
  Fish: "மீன்",
  Prawn: "இறால்",
  Prawns: "இறால்",
  Oil: "எண்ணெய்",
  "Coconut Oil": "தேங்காய் எண்ணெய்",
  "Gingelly Oil": "நல்லெண்ணெய்",
  Coconut: "தேங்காய்",
  Garlic: "பூண்டு",
  Ginger: "இஞ்சி",
  Potato: "உருளைக்கிழங்கு",
  Carrot: "கேரட்",
  Beans: "பீன்ஸ்",
  Brinjal: "கத்திரிக்காய்",
  Cabbage: "முட்டைக்கோஸ்",
  Cauliflower: "காலிபிளவர்",
  "Green Chilli": "பச்சை மிளகாய்",
  "Red Chilli": "சிவப்பு மிளகாய்",
  "Chilli Powder": "மிளகாய் தூள்",
  "Turmeric Powder": "மஞ்சள் தூள்",
  "Coriander Powder": "மல்லி தூள்",
  "Curry Leaves": "கறிவேப்பிலை",
  "Coriander Leaves": "கொத்தமல்லி இலை",
  Pepper: "மிளகு",
  Cumin: "சீரகம்",
  Fennel: "சோம்பு",
  Mustard: "கடுகு",
  Cinnamon: "பட்டை",
  Cloves: "கிராம்பு",
  Tamarind: "புளி",
  Jaggery: "வெல்லம்",
  "Toor Dal": "துவரம் பருப்பு",
  "Urad Dal": "உளுத்தம் பருப்பு",
  "Moong Dal": "பாசிப் பருப்பு",
  "Chana Dal": "கடலைப் பருப்பு",
  Dal: "பருப்பு",
  Raisins: "உலர் திராட்சை",
  Almonds: "பாதாம்",
  Lemon: "எலுமிச்சை",
  Wheat: "கோதுமை",
  Maida: "மைதா",
  Rava: "ரவை",
  Ragi: "ராகி",
  Flour: "மாவு",
  Tea: "தேநீர்",
  Coffee: "காபி",
  // Common dishes (+ alternate spellings)
  "Chicken Biryani": "சிக்கன் பிரியாணி",
  "Chicken Biriyani": "சிக்கன் பிரியாணி",
  "Mutton Biryani": "மட்டன் பிரியாணி",
  "Mutton Biriyani": "மட்டன் பிரியாணி",
  "Veg Biryani": "வெஜ் பிரியாணி",
  "Veg Biriyani": "வெஜ் பிரியாணி",
  Biryani: "பிரியாணி",
  Biriyani: "பிரியாணி",
  Kuska: "குஸ்கா",
  "Veg Pulao": "வெஜ் புலாவ்",
  Sambar: "சாம்பார்",
  "Sambar Rice": "சாம்பார் சாதம்",
  Rasam: "ரசம்",
  "Curd Rice": "தயிர் சாதம்",
  "Lemon Rice": "எலுமிச்சை சாதம்",
  "Tomato Rice": "தக்காளி சாதம்",
  "Coconut Rice": "தேங்காய் சாதம்",
  "Tamarind Rice": "புளி சாதம்",
  Puliyodarai: "புளியோதரை",
  Raita: "ரைத்தா",
  Payasam: "பாயசம்",
  Kesari: "கேசரி",
  Halwa: "அல்வா",
  Idli: "இட்லி",
  Idly: "இட்லி",
  Dosa: "தோசை",
  Dosai: "தோசை",
  Pongal: "பொங்கல்",
  "Ven Pongal": "வெண் பொங்கல்",
  "Sweet Pongal": "சர்க்கரை பொங்கல்",
  Vada: "வடை",
  Vadai: "வடை",
  "Medu Vada": "மெது வடை",
  Poori: "பூரி",
  Puri: "பூரி",
  Upma: "உப்புமா",
  Uppuma: "உப்புமா",
  Chapati: "சப்பாத்தி",
  Chappathi: "சப்பாத்தி",
  Parotta: "பரோட்டா",
  Poriyal: "பொரியல்",
  Kootu: "கூட்டு",
  Kurma: "குருமா",
  Korma: "குருமா",
  Kuzhambu: "குழம்பு",
  "Vatha Kuzhambu": "வத்தக்குழம்பு",
  "Mutton Chukka": "மட்டன் சுக்கா",
  "Chicken 65": "சிக்கன் 65",
  "Gulab Jamun": "குலாப் ஜாமுன்",
};

const LOWER_ITEM_NAMES_TA = new Map<string, string>(
  Object.entries(COMMON_ITEM_NAMES_TA).map(([k, v]) => [k.toLowerCase(), v]),
);

export function lookupCommonTamilName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  return (
    COMMON_ITEM_NAMES_TA[trimmed] ??
    LOWER_ITEM_NAMES_TA.get(trimmed.toLowerCase()) ??
    null
  );
}

export function translateCategory(category: string, locale: Locale): string {
  if (locale === "ta") return CATEGORY_LABELS_TA[category] ?? category;
  return category;
}

export function translateItemName(
  name: string,
  locale: Locale,
  nameTa?: string | null,
): string {
  if (locale === "ta") {
    const custom = nameTa?.trim();
    if (custom) return custom;
    return lookupCommonTamilName(name) ?? name;
  }
  return name;
}

export function formatQuantityLocalized(
  baseQty: number,
  unitType: UnitType,
  locale: Locale,
): { primary: string; secondary: string | null } {
  const numFmt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
  const kgUnit = locale === "ta" ? "கிலோ" : "kg";
  const gUnit = locale === "ta" ? "கிராம்" : "g";
  const lUnit = locale === "ta" ? "லிட்டர்" : "L";
  const mlUnit = locale === "ta" ? "மி.லி" : "ml";
  const pcsUnit = locale === "ta" ? "எண்" : "pcs";

  if (unitType === "weight") {
    const roundedG = Math.round(baseQty * 100) / 100;
    if (roundedG >= 1000) {
      const kg = Math.round((roundedG / 1000) * 1000) / 1000;
      return {
        primary: `${numFmt.format(kg)} ${kgUnit}`,
        secondary: `${numFmt.format(roundedG)} ${gUnit}`,
      };
    }
    return { primary: `${numFmt.format(roundedG)} ${gUnit}`, secondary: null };
  }

  if (unitType === "volume") {
    const roundedMl = Math.round(baseQty * 100) / 100;
    if (roundedMl >= 1000) {
      const liters = Math.round((roundedMl / 1000) * 1000) / 1000;
      return {
        primary: `${numFmt.format(liters)} ${lUnit}`,
        secondary: `${numFmt.format(roundedMl)} ${mlUnit}`,
      };
    }
    return { primary: `${numFmt.format(roundedMl)} ${mlUnit}`, secondary: null };
  }

  const exact = Math.round(baseQty * 100) / 100;
  const ceiled = Math.ceil(baseQty - 1e-9);
  const exactLabel = locale === "ta" ? "துல்லியமாக" : "exact";
  return {
    primary: `${new Intl.NumberFormat("en-IN").format(ceiled)} ${pcsUnit}`,
    secondary:
      Math.abs(ceiled - exact) > 0.01
        ? `${exactLabel} ${numFmt.format(exact)}`
        : null,
  };
}

export function formatRateLocalized(
  purchasePrice: number,
  purchaseQuantityBase: number,
  unitType: UnitType,
  formatCurrencyFn: (amount: number) => string,
  locale: Locale,
): string {
  const qty = formatQuantityLocalized(purchaseQuantityBase, unitType, locale);
  return `${formatCurrencyFn(purchasePrice)} / ${qty.primary}`;
}

export function getUnitTypeLabel(unitType: UnitType, locale: Locale): string {
  if (locale === "ta") {
    if (unitType === "weight") return "எடை (கிராம் / கிலோ)";
    if (unitType === "volume") return "அளவு (மி.லி / லிட்டர்)";
    return "எண்ணிக்கை (எண்)";
  }
  if (unitType === "weight") return "Weight (g / kg)";
  if (unitType === "volume") return "Volume (ml / L)";
  return "Count (pcs)";
}

export const MESSAGES = {
  en: {
    brandSub: "Catering Planner",
    footer: "CaterCalc · Single-user catering quantity & budget planner",
    nav: {
      dashboard: "Dashboard",
      homeShort: "Home",
      ingredients: "Ingredients",
      itemsShort: "Items",
      foods: "Foods",
      calculator: "Calculator",
      calcShort: "Calc",
      events: "Saved Events",
      eventsShort: "Events",
      newReport: "New Report",
      reportShort: "Report",
    },
    common: {
      cancel: "Cancel",
      save: "Save",
      saving: "Saving...",
      edit: "Edit",
      delete: "Delete",
      close: "Close",
      clear: "Clear",
      reset: "Reset",
      confirm: "Confirm",
      allCategories: "All categories",
      guests: "guests",
      guest: "guest",
      foods: "foods",
      food: "food",
      items: "items",
      optional: "optional",
    },
    dashboard: {
      title: "Catering Calculator",
      subtitle:
        "Know exactly how many grams to buy and how much money you need for any event.",
      ingredientsCard: "Ingredients",
      ingredientsCardSub: "Raw materials & prices",
      foodsCard: "Foods",
      foodsCardSub: "Dishes & exact recipes",
      eventsCard: "Saved Events",
      eventsCardSub: "Reopen printable shopping & cost reports",
      howItWorks: "How it works",
      howItWorksSub: "Three quick steps to plan your next catering event.",
      openCalculator: "Open Calculator",
      step1: "Step 1",
      step1Title: "Add Ingredients & Prices",
      step1Desc:
        "Enter items like Rice, Chicken, Oil, or Milk with their price per kg, liter, or piece.",
      step2: "Step 2",
      step2Title: "Create Foods & Recipes",
      step2Desc:
        "Pick the ingredients needed for each dish (for 1, 10, or 100 guests — auto-scales).",
      step3: "Step 3",
      step3Title: "Enter Guests & Get Report",
      step3Desc:
        "See exact grams/kg of every ingredient needed and total money to spend — ready to print or export.",
      recentEvents: "Recent Saved Events",
      viewAll: "View all",
    },
    ingredients: {
      pageTitle: "Ingredients & Prices",
      pageSubtitle:
        "Add raw materials with their purchase price. Updating a price automatically updates every recipe and calculator report.",
      searchPlaceholder: "Search ingredients...",
      addBtn: "Add Ingredient",
      addFirstBtn: "Add your first ingredient",
      emptyTitle: "No ingredients added yet",
      emptyDesc:
        "Add items like Rice, Chicken, Oil, or Spices along with their market price (e.g. ₹120 per 1 kg).",
      noMatchTitle: "No ingredients match your search",
      noMatchDesc: "Try clearing the search term or picking a different category.",
      colIngredient: "Ingredient",
      colCategory: "Category",
      colMarketRate: "Market Rate",
      colUnitCost: "Unit Cost",
      colUsedIn: "Used In",
      colActions: "Actions",
      unused: "Unused",
      editPrice: "Edit Price",
      modalAddTitle: "Add Ingredient",
      modalEditTitle: "Edit Ingredient",
      modalSubtitle:
        "Enter the market price for the pack size you normally buy.",
      nameLabel: "Ingredient Name (English) *",
      nameTaLabel: "Tamil Name (தமிழ் பெயர்)",
      nameTaPlaceholder: "e.g. அரிசி (optional)",
      autoTranslateBtn: "Auto → தமிழ்",
      translating: "Translating...",
      translateEnterFirst: "Enter an ingredient name first.",
      translateFailed: "Could not auto-translate right now. You can type it manually.",
      namePlaceholder: "e.g. Basmati Rice",
      categoryLabel: "Category *",
      measuredByLabel: "Measured By *",
      lockedNote: "Locked because used in",
      purchaseRateTitle: "Purchase Rate",
      purchaseRateExample: "e.g.",
      priceLabel: "Price *",
      perQtyLabel: "Per Quantity *",
      unitLabel: "Unit",
      calcRatePrefix: "Calculated rate:",
      calcRateHint: "Enter price & quantity to preview unit cost.",
      notesLabel: "Notes (optional)",
      notesPlaceholder: "Preferred brand, wholesale vendor, quality note...",
      saveChanges: "Save Changes",
      deleteTitle: "Delete",
      deleteInUse:
        "This ingredient is currently used in recipes and cannot be removed until taken out of those foods.",
      deletePermanent:
        "This ingredient and its market price will be permanently removed.",
    },
    foods: {
      pageTitle: "Foods & Recipes",
      pageSubtitle:
        "Build dishes by choosing ingredients and quantities. Each card shows your live cost per guest.",
      newTitle: "Create Food Recipe",
      newSubtitle:
        "Define a dish and list every ingredient required to prepare it.",
      editTitle: "Edit Food Recipe",
      editSubtitle:
        "Adjust ingredients, quantities, or base servings. Saved reports will reflect updates automatically.",
      searchPlaceholder: "Search foods or ingredients...",
      createBtn: "Create Food",
      createFirstBtn: "Create your first food",
      emptyTitle: "No foods created yet",
      emptyDesc:
        "Create dishes like Chicken Biryani, Raita, or Gulab Jamun and specify how many grams of each ingredient are needed.",
      noMatchTitle: "No foods match your filter",
      noMatchDesc: "Try another search keyword or category.",
      baseLabel: "Base:",
      estCostPerGuest: "Est. cost / guest",
      ingredientsCountLabel: "Ingredients",
      calculateBtn: "Calculate",
      backToFoods: "Back to Foods",
      needIngredientsTitle: "Add ingredients first",
      needIngredientsDesc:
        "Before creating a food recipe, add at least one ingredient (with its market price) in the Ingredients page.",
      goToIngredients: "Go to Ingredients",
      detailsTitle: "Food Details",
      foodNameLabel: "Food / Dish Name (English) *",
      foodNameTaLabel: "Tamil Name (தமிழ் பெயர்)",
      foodNameTaPlaceholder: "e.g. சிக்கன் பிரியாணி (optional)",
      foodNamePlaceholder: "e.g. Chicken Dum Biryani",
      categoryLabel: "Category *",
      servingsLabel: "Recipe Base Servings *",
      servingsTipStart: "Tip: Enter ingredient amounts for",
      servingsTipEnd:
        "below. The calculator will automatically scale them to any guest count.",
      descLabel: "Description (optional)",
      descPlaceholder: "Short note about this dish or serving style...",
      recipeIngredientsTitle: "Recipe Ingredients",
      recipeIngredientsSub:
        "Select each ingredient and how much is needed for this batch size.",
      addRow: "Add Row",
      ingredientN: "Ingredient",
      chooseIngredient: "Choose ingredient...",
      rateLabel: "Rate:",
      quantityLabel: "Quantity",
      unitLabel: "Unit",
      batchTotalLabel: "Batch total for",
      costPerGuestLabel: "Cost per guest:",
      saveFood: "Save Food",
      updateFood: "Update Food",
      estPerGuestShort: "Est. per guest",
      deleteDesc:
        "This dish and its recipe list will be removed. Foods used in saved events cannot be deleted.",
    },
    calculator: {
      pageTitle: "Catering Calculator",
      pageSubtitle:
        "Enter guest count, select foods, and generate a combined shopping list showing exact grams, quantities, and total cost.",
      step1Title: "Event Size & Buffer",
      guestCountLabel: "Number of Guests *",
      bufferLabel: "Extra Buffer / Wastage Margin (%)",
      noBuffer: "No buffer",
      step2Title: "Select Menu Foods",
      selectedBadge: "selected",
      filterPlaceholder: "Filter foods...",
      customGuests: "Custom guests:",
      leaveBlankHint: "Leave Custom guests blank to serve all",
      generateReport: "Generate Report",
      calculating: "Calculating...",
      calculateShort: "Calculate",
      noFoodsTitle: "No foods available yet",
      noFoodsDesc:
        "Add ingredients with prices first, then create at least one food recipe to use the catering calculator.",
      selectAtLeastOne: "Please select at least one food item to calculate.",
      saveEventTitle: "Save Catering Event",
      saveEventSubtitle:
        "Save this menu so you can reopen, print, or export it anytime.",
      eventNameLabel: "Event Name *",
      eventNamePlaceholder: "e.g. Arun Wedding Reception",
      eventDateLabel: "Event Date (optional)",
      eventNotesLabel: "Notes (optional)",
      eventNotesPlaceholder: "Venue, delivery time, special instructions...",
      saveReportBtn: "Save Report",
      bufferShort: "buffer",
    },
    report: {
      defaultTitle: "Catering Ingredient & Budget Report",
      printDefaultTitle: "Ingredient Shopping List",
      brandSubtitle: "Shopping List & Estimated Prices",
      totalItemsLabel: "Total Items",
      printHint: "Items, quantities, and estimated prices for purchasing.",
      printedOn: "Printed on",
      reportLangLabel: "Report Language",
      saveEvent: "Save Event",
      exportCsv: "Export CSV",
      printPdf: "Print / PDF",
      shareBtn: "Share PDF",
      preparingPdf: "Preparing PDF...",
      shareModalTitle: "Share Shopping List",
      shareModalSubtitle:
        "Only items, quantities, and prices are included — no dish names or recipes.",
      shareDownloadPdf: "Download PDF File",
      shareDownloadPdfSub: "Save the A4 PDF to attach anywhere manually",
      shareWhatsapp: "Send PDF on WhatsApp",
      shareWhatsappSub:
        "Opens native share on mobile, or downloads PDF + opens WhatsApp Web",
      shareNativeNow: "Share PDF Now",
      shareNativeNowSub: "Send the generated PDF via WhatsApp, Messages, etc.",
      shareWhatsappDownloadedToast:
        "PDF downloaded! Attach it in your WhatsApp chat.",
      shareCopyText: "Copy Text List (optional)",
      shareCopyTextSub: "Paste into Messages, SMS, or any chat app",
      copiedToast: "Shopping list copied to clipboard.",
      pdfDownloadedToast: "PDF downloaded.",
      pdfFailedToast: "Could not generate PDF. Try Print / PDF instead.",
      totalGuests: "Total Guests",
      bufferAdded: "buffer added",
      selectedFoods: "Selected Foods",
      ingredientsWord: "ingredients",
      totalBudget: "Total Budget",
      estimatedSpend: "Estimated spend",
      costPerGuest: "Cost / Guest",
      avgPerPlate: "Average per plate",
      menuBreakdown: "Menu Cost Breakdown",
      shoppingListTitle: "Combined Ingredient Shopping List",
      mobileHint: "Tap an item to mark it bought while shopping.",
      desktopHint:
        "Quantities from all selected foods are merged automatically into one total per ingredient.",
      done: "done",
      colIngredient: "Ingredient",
      colUsedIn: "Used In",
      colTotalNeeded: "Total Needed",
      colMarketRate: "Market Rate",
      colEstCost: "Est. Cost",
      grandTotalBudget: "Grand Total Budget",
      grandTotalFull: "Grand Total Estimated Budget",
      csvDownloaded: "CSV report downloaded.",
      csvHeaders: [
        "Category",
        "Ingredient",
        "Total Needed",
        "Exact Base Quantity",
        "Unit",
        "Market Rate",
        "Estimated Cost",
      ],
    },
    events: {
      pageTitle: "Saved Events",
      pageSubtitle:
        "Reopen saved event reports anytime. Costs always reflect your latest ingredient prices.",
      emptyTitle: "No saved events yet",
      emptyDesc:
        "Generate a report in the Calculator and click Save Event to keep a record of past or upcoming catering quotes.",
      estTotalBudget: "Est. total budget",
      openReport: "Open Report",
      backToEvents: "Back to Saved Events",
      savedPrefix: "Saved",
      deleteDesc:
        "This saved event report will be permanently removed. Your foods and ingredients won't be affected.",
      deleteEventBtn: "Delete Event",
    },
  },
  ta: {
    brandSub: "சமையல் திட்டமிடுபவர்",
    footer: "CaterCalc · ஒற்றை பயனர் சமையல் அளவு மற்றும் செலவு கணிப்பான்",
    nav: {
      dashboard: "முகப்பு",
      homeShort: "முகப்பு",
      ingredients: "பொருட்கள்",
      itemsShort: "பொருள்",
      foods: "உணவுகள்",
      calculator: "கணிப்பான்",
      calcShort: "கணிப்பு",
      events: "நிகழ்வுகள்",
      eventsShort: "நிகழ்வு",
      newReport: "புதிய அறிக்கை",
      reportShort: "அறிக்கை",
    },
    common: {
      cancel: "ரத்து செய்",
      save: "சேமி",
      saving: "சேமிக்கப்படுகிறது...",
      edit: "திருத்து",
      delete: "நீக்கு",
      close: "மூடு",
      clear: "அழி",
      reset: "மீட்டமை",
      confirm: "உறுதி செய்",
      allCategories: "அனைத்து வகைகள்",
      guests: "நபர்கள்",
      guest: "நபர்",
      foods: "உணவுகள்",
      food: "உணவு",
      items: "பொருட்கள்",
      optional: "விருப்பம்",
    },
    dashboard: {
      title: "சமையல் கணிப்பான்",
      subtitle:
        "எந்த நிகழ்விற்கும் எத்தனை கிராம் பொருட்கள் வாங்க வேண்டும் மற்றும் மொத்த செலவு எவ்வளவு என்பதை உடனே அறியுங்கள்.",
      ingredientsCard: "பொருட்கள்",
      ingredientsCardSub: "மூலப்பொருட்கள் & விலை",
      foodsCard: "உணவுகள்",
      foodsCardSub: "உணவு வகைகள் & அளவுகள்",
      eventsCard: "சேமித்த நிகழ்வுகள்",
      eventsCardSub: "அச்சிடக்கூடிய அறிக்கைகளை மீண்டும் திறக்கவும்",
      howItWorks: "எப்படி பயன்படுத்துவது",
      howItWorksSub: "உங்கள் சமையல் நிகழ்வை திட்டமிட 3 எளிய படிகள்.",
      openCalculator: "கணிப்பானைத் திற",
      step1: "படி 1",
      step1Title: "பொருட்கள் & விலையை சேர்க்கவும்",
      step1Desc:
        "அரிசி, சிக்கன், எண்ணெய், பால் போன்ற பொருட்களின் கிலோ/லிட்டர்/எண் விலையை உள்ளிடவும்.",
      step2: "படி 2",
      step2Title: "உணவுகள் & செய்முறையை உருவாக்கவும்",
      step2Desc:
        "ஒவ்வொரு உணவிற்கும் தேவையான பொருட்களின் அளவை உள்ளிடவும் (1, 10 அல்லது 100 நபர்களுக்கு).",
      step3: "படி 3",
      step3Title: "நபர்கள் எண்ணிக்கை & அறிக்கை",
      step3Desc:
        "தேவையான மொத்த கிராம்/கிலோ மற்றும் மொத்த செலவை PDF அல்லது CSV ஆக உடனே பெறுங்கள்.",
      recentEvents: "சமீபத்திய சேமித்த நிகழ்வுகள்",
      viewAll: "அனைத்தும் பார்க்க",
    },
    ingredients: {
      pageTitle: "பொருட்கள் & விலைகள்",
      pageSubtitle:
        "மூலப்பொருட்கள் மற்றும் அவற்றின் சந்தை விலையை சேர்க்கவும். விலையை மாற்றினால் எல்லா அறிக்கைகளும் தானாக புதுப்பிக்கப்படும்.",
      searchPlaceholder: "பொருட்களைத் தேடு...",
      addBtn: "பொருள் சேர்",
      addFirstBtn: "முதல் பொருளைச் சேர்க்கவும்",
      emptyTitle: "இன்னும் பொருட்கள் சேர்க்கப்படவில்லை",
      emptyDesc:
        "அரிசி, சிக்கன், எண்ணெய் அல்லது மசாலா பொருட்களை அவற்றின் சந்தை விலையுடன் சேர்க்கவும் (உதா: ₹120 / 1 கிலோ).",
      noMatchTitle: "தேடலுக்கு பொருத்தமான பொருள் இல்லை",
      noMatchDesc: "தேடல் சொல்லை மாற்றி அல்லது வேறு வகையைத் தேர்ந்தெடுத்து பார்க்கவும்.",
      colIngredient: "பொருள்",
      colCategory: "வகை",
      colMarketRate: "சந்தை விலை",
      colUnitCost: "அலகு விலை",
      colUsedIn: "பயன்படும் உணவு",
      colActions: "செயல்கள்",
      unused: "பயன்படாதது",
      editPrice: "விலை திருத்து",
      modalAddTitle: "பொருள் சேர்",
      modalEditTitle: "பொருளைத் திருத்து",
      modalSubtitle:
        "நீங்கள் வாங்கும் அளவிற்கான சந்தை விலையை உள்ளிடவும்.",
      nameLabel: "பொருளின் பெயர் (ஆங்கிலம்) *",
      nameTaLabel: "தமிழ் பெயர் (விருப்பம்)",
      nameTaPlaceholder: "உதா: அரிசி",
      autoTranslateBtn: "தானியங்கி → தமிழ்",
      translating: "மொழிபெயர்க்கிறது...",
      translateEnterFirst: "முதலில் பொருளின் பெயரை உள்ளிடவும்.",
      translateFailed: "தானியங்கி மொழிபெயர்ப்பு தோல்வி. நீங்களே தட்டச்சு செய்யலாம்.",
      namePlaceholder: "உதா: Basmati Rice",
      categoryLabel: "வகை *",
      measuredByLabel: "அளவிடும் முறை *",
      lockedNote: "உணவுகளில் பயன்படுவதால் மாற்ற இயலாது:",
      purchaseRateTitle: "கொள்முதல் விலை",
      purchaseRateExample: "உதா:",
      priceLabel: "விலை *",
      perQtyLabel: "அளவு *",
      unitLabel: "அலகு",
      calcRatePrefix: "கணக்கிட்ட விலை:",
      calcRateHint: "அலகு விலையை பார்க்க விலை & அளவை உள்ளிடவும்.",
      notesLabel: "குறிப்புகள் (விருப்பம்)",
      notesPlaceholder: "பிராண்ட், கடைக்காரர் விவரம், தரக் குறிப்பு...",
      saveChanges: "மாற்றங்களைச் சேமி",
      deleteTitle: "நீக்கவா",
      deleteInUse:
        "இந்தப் பொருள் உணவுகளில் பயன்படுத்தப்பட்டுள்ளது. முதலில் அந்த உணவுகளில் இருந்து நீக்கவும்.",
      deletePermanent:
        "இந்தப் பொருள் மற்றும் அதன் சந்தை விலை நிரந்தரமாக நீக்கப்படும்.",
    },
    foods: {
      pageTitle: "உணவுகள் & செய்முறை",
      pageSubtitle:
        "தேவையான பொருட்கள் மற்றும் அளவுகளை சேர்த்து உணவுகளை உருவாக்கவும். ஒரு நபருக்கான செலவு உடனே தெரியும்.",
      newTitle: "புதிய உணவு உருவாக்கு",
      newSubtitle:
        "ஒரு உணவை உருவாக்கி அதற்குத் தேவையான அனைத்து பொருட்களையும் சேர்க்கவும்.",
      editTitle: "உணவு செய்முறையைத் திருத்து",
      editSubtitle:
        "பொருட்கள், அளவுகள் அல்லது நபர்கள் எண்ணிக்கையை மாற்றலாம். சேமித்த அறிக்கைகள் தானாக புதுப்பிக்கப்படும்.",
      searchPlaceholder: "உணவு அல்லது பொருளைத் தேடு...",
      createBtn: "உணவு உருவாக்கு",
      createFirstBtn: "முதல் உணவை உருவாக்கவும்",
      emptyTitle: "இன்னும் உணவுகள் உருவாக்கப்படவில்லை",
      emptyDesc:
        "சிக்கன் பிரியாணி, ரைத்தா, பாயசம் போன்ற உணவுகளை உருவாக்கி தேவையான கிராம் அளவுகளை உள்ளிடவும்.",
      noMatchTitle: "தேடலுக்கு பொருத்தமான உணவு இல்லை",
      noMatchDesc: "வேறு சொல் அல்லது வகையைத் தேர்ந்தெடுக்கவும்.",
      baseLabel: "அடிப்படை:",
      estCostPerGuest: "ஒரு நபர் செலவு",
      ingredientsCountLabel: "பொருட்கள்",
      calculateBtn: "கணிக்குக",
      backToFoods: "உணவுகளுக்குத் திரும்பு",
      needIngredientsTitle: "முதலில் பொருட்களைச் சேர்க்கவும்",
      needIngredientsDesc:
        "உணவு உருவாக்கும் முன் பொருட்கள் பக்கத்தில் குறைந்தது ஒரு பொருளை (விலையுடன்) சேர்க்கவும்.",
      goToIngredients: "பொருட்கள் பக்கத்திற்குச் செல்",
      detailsTitle: "உணவு விவரங்கள்",
      foodNameLabel: "உணவின் பெயர் (ஆங்கிலம்) *",
      foodNameTaLabel: "தமிழ் பெயர் (விருப்பம்)",
      foodNameTaPlaceholder: "உதா: சிக்கன் பிரியாணி",
      foodNamePlaceholder: "உதா: Chicken Dum Biryani",
      categoryLabel: "வகை *",
      servingsLabel: "அடிப்படை நபர்கள் *",
      servingsTipStart: "குறிப்பு: கீழே",
      servingsTipEnd:
        "க்கான பொருள் அளவை உள்ளிடவும். கணிப்பான் எந்த நபர்கள் எண்ணிக்கைக்கும் தானாக கணக்கிடும்.",
      descLabel: "விளக்கம் (விருப்பம்)",
      descPlaceholder: "இந்த உணவை பற்றிய சுருக்கமான குறிப்பு...",
      recipeIngredientsTitle: "தேவையான பொருட்கள்",
      recipeIngredientsSub:
        "இந்த அளவிற்குத் தேவையான ஒவ்வொரு பொருளையும் அளவையும் தேர்வு செய்யவும்.",
      addRow: "வரிசை சேர்",
      ingredientN: "பொருள்",
      chooseIngredient: "பொருளைத் தேர்ந்தெடு...",
      rateLabel: "விலை:",
      quantityLabel: "அளவு",
      unitLabel: "அலகு",
      batchTotalLabel: "மொத்த செலவு:",
      costPerGuestLabel: "ஒரு நபர் செலவு:",
      saveFood: "உணவைச் சேமி",
      updateFood: "உணவைப் புதுப்பி",
      estPerGuestShort: "ஒரு நபருக்கு",
      deleteDesc:
        "இந்த உணவும் அதன் பொருள் பட்டியலும் நீக்கப்படும். சேமித்த நிகழ்வுகளில் பயன்படும் உணவுகளை நீக்க முடியாது.",
    },
    calculator: {
      pageTitle: "சமையல் கணிப்பான்",
      pageSubtitle:
        "நபர்கள் எண்ணிக்கையை உள்ளிட்டு உணவுகளைத் தேர்வு செய்தால், தேவையான கிராம்/கிலோ மற்றும் மொத்த செலவு அறிக்கை கிடைக்கும்.",
      step1Title: "நிகழ்வு அளவு & கூடுதல் %",
      guestCountLabel: "மொத்த நபர்கள் *",
      bufferLabel: "கூடுதல் அளவு / சேதாரம் (%)",
      noBuffer: "கூடுதல் இல்லை",
      step2Title: "உணவுகளைத் தேர்ந்தெடுக்கவும்",
      selectedBadge: "தேர்வு",
      filterPlaceholder: "உணவுகளைத் தேடு...",
      customGuests: "தனி நபர்கள்:",
      leaveBlankHint: "காலியாக விட்டால் அனைவருக்கும் கணக்கிடும்:",
      generateReport: "அறிக்கை உருவாக்கு",
      calculating: "கணக்கிடப்படுகிறது...",
      calculateShort: "கணிக்குக",
      noFoodsTitle: "உணவுகள் இன்னும் இல்லை",
      noFoodsDesc:
        "முதலில் பொருட்களையும் விலையையும் சேர்த்து, பிறகு ஒரு உணவை உருவாக்கவும்.",
      selectAtLeastOne: "குறைந்தது ஒரு உணவைத் தேர்ந்தெடுக்கவும்.",
      saveEventTitle: "நிகழ்வைச் சேமி",
      saveEventSubtitle:
        "இந்த பட்டியலை எப்போது வேண்டுமானாலும் திறக்கவும் அச்சிடவும் சேமித்து வைக்கவும்.",
      eventNameLabel: "நிகழ்வின் பெயர் *",
      eventNamePlaceholder: "உதா: அருண் திருமண வரவேற்பு",
      eventDateLabel: "நிகழ்வு தேதி (விருப்பம்)",
      eventNotesLabel: "குறிப்புகள் (விருப்பம்)",
      eventNotesPlaceholder: "இடம், நேரம், சிறப்பு குறிப்புகள்...",
      saveReportBtn: "அறிக்கையைச் சேமி",
      bufferShort: "கூடுதல்",
    },
    report: {
      defaultTitle: "சமையல் பொருட்கள் & செலவு அறிக்கை",
      printDefaultTitle: "பொருள் வாங்கும் பட்டியல்",
      brandSubtitle: "பொருட்கள் மற்றும் மதிப்பீட்டு விலைகள்",
      totalItemsLabel: "மொத்த பொருட்கள்",
      printHint: "வாங்க வேண்டிய பொருட்கள், அளவுகள் மற்றும் மதிப்பீட்டு விலைகள்.",
      printedOn: "அச்சிட்ட தேதி",
      reportLangLabel: "அறிக்கை மொழி",
      saveEvent: "நிகழ்வைச் சேமி",
      exportCsv: "CSV பதிவிறக்கு",
      printPdf: "அச்சிடு / PDF",
      shareBtn: "PDF பகிர்",
      preparingPdf: "PDF தயாராகிறது...",
      shareModalTitle: "வாங்கும் பட்டியலைப் பகிர்",
      shareModalSubtitle:
        "பொருட்கள், அளவுகள், விலைகள் மட்டுமே இருக்கும் — உணவுப் பெயர்கள் இருக்காது.",
      shareDownloadPdf: "PDF கோப்பைப் பதிவிறக்கு",
      shareDownloadPdfSub: "A4 PDF-ஐ சேமித்து எங்கும் அனுப்பலாம்",
      shareWhatsapp: "WhatsApp-இல் PDF அனுப்பு",
      shareWhatsappSub:
        "மொபைலில் நேரடியாக PDF பகிர்; கணினியில் PDF பதிவிறக்கி WhatsApp திற",
      shareNativeNow: "இப்போது PDF பகிர்",
      shareNativeNowSub: "WhatsApp, Messages போன்றவற்றில் PDF கோப்பை அனுப்பு",
      shareWhatsappDownloadedToast:
        "PDF பதிவிறக்கப்பட்டது! WhatsApp சாட்டில் இணைக்கவும்.",
      shareCopyText: "உரைப் பட்டியலை நகலெடு (விருப்பம்)",
      shareCopyTextSub: "Messages, SMS அல்லது எந்த செயலியிலும் ஒட்டலாம்",
      copiedToast: "பட்டியல் நகலெடுக்கப்பட்டது.",
      pdfDownloadedToast: "PDF பதிவிறக்கப்பட்டது.",
      pdfFailedToast: "PDF உருவாக்க முடியவில்லை. அச்சிடு / PDF-ஐ முயற்சிக்கவும்.",
      totalGuests: "மொத்த நபர்கள்",
      bufferAdded: "கூடுதல் சேர்க்கப்பட்டது",
      selectedFoods: "தேர்ந்தெடுத்த உணவுகள்",
      ingredientsWord: "பொருட்கள்",
      totalBudget: "மொத்த செலவு",
      estimatedSpend: "மதிப்பீட்டுச் செலவு",
      costPerGuest: "ஒரு நபர் செலவு",
      avgPerPlate: "சராசரி இலை விலை",
      menuBreakdown: "உணவு வாரியான செலவு",
      shoppingListTitle: "ஒருங்கிணைந்த பொருள் வாங்கும் பட்டியல்",
      mobileHint: "கடையில் வாங்கியதும் பொருளைத் தட்டி குறிக்கவும்.",
      desktopHint:
        "எல்லா உணவுகளின் ஒரே பொருள் அளவுகளும் தானாகக் கூட்டி ஒரே வரிசையில் காட்டப்படும்.",
      done: "முடிந்தது",
      colIngredient: "பொருள்",
      colUsedIn: "பயன்படும் உணவுகள்",
      colTotalNeeded: "தேவையான மொத்த அளவு",
      colMarketRate: "சந்தை விலை",
      colEstCost: "மதிப்பீட்டு செலவு",
      grandTotalBudget: "மொத்த மதிப்பீட்டு செலவு",
      grandTotalFull: "மொத்த மதிப்பீட்டு செலவு",
      csvDownloaded: "CSV அறிக்கை பதிவிறக்கப்பட்டது.",
      csvHeaders: [
        "வகை",
        "பொருள்",
        "தேவையான மொத்த அளவு",
        "துல்லிய அளவு",
        "அலகு",
        "சந்தை விலை",
        "மதிப்பீட்டு செலவு",
      ],
    },
    events: {
      pageTitle: "சேமித்த நிகழ்வுகள்",
      pageSubtitle:
        "சேமித்த நிகழ்வு அறிக்கைகளை எப்போதும் திறக்கலாம். செலவுகள் சமீபத்திய பொருள் விலையை காட்டும்.",
      emptyTitle: "சேமித்த நிகழ்வுகள் இல்லை",
      emptyDesc:
        "கணிப்பானில் அறிக்கை உருவாக்கி 'நிகழ்வைச் சேமி' என்பதை கிளிக் செய்து பதிவு செய்யுங்கள்.",
      estTotalBudget: "மொத்த மதிப்பீட்டு செலவு",
      openReport: "அறிக்கையைத் திற",
      backToEvents: "நிகழ்வுகளுக்குத் திரும்பு",
      savedPrefix: "சேமித்தது",
      deleteDesc:
        "இந்த சேமித்த அறிக்கை நிரந்தரமாக நீக்கப்படும். உங்கள் பொருட்களும் உணவுகளும் பாதிக்கப்படாது.",
      deleteEventBtn: "நிகழ்வை நீக்கு",
    },
  },
} as const;

export type AppMessages = (typeof MESSAGES)[Locale];
