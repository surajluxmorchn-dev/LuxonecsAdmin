import sampleData from './faqs.json';

export function normalizeFaqPayload(payload) {
  const records = Array.isArray(payload) ? payload : payload?.faqs || payload?.items;
  if (!Array.isArray(records)) {
    throw new Error('FAQ API returned an unsupported data format.');
  }

  const categoriesById = new Map(
    (Array.isArray(payload.categories) ? payload.categories : sampleData.categories)
      .map((category) => {
        const normalizedCategory = {
          ...category,
          id: String(category.id),
          name: category.name || category.label
        };
        return [normalizedCategory.id, normalizedCategory];
      })
  );
  const faqs = records.map((faq, index) => {
    const categoryValue = faq.category;
    const rawCategoryId = faq.categoryId ?? (typeof categoryValue === 'object'
      ? categoryValue?.id
      : categoryValue);
    const categoryId = rawCategoryId == null ? '' : String(rawCategoryId);
    const categoryName = faq.categoryName || categoryValue?.name ||
      categoriesById.get(categoryId)?.name;
    if (categoryId && categoryName && !categoriesById.has(categoryId)) {
      categoriesById.set(categoryId, { id: categoryId, name: categoryName });
    }
    return {
      ...faq,
      id: String(faq.id ?? `faq-${index + 1}`),
      categoryId,
      question: faq.question || faq.title || '',
      answer: faq.answer || faq.content || ''
    };
  });
  return { categories: [...categoriesById.values()], faqs };
}

export function createCategoryId(name) {
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${slug || 'category'}-${Date.now()}`;
}
