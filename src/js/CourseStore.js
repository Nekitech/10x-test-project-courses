export const ALL_CATEGORY = 'All';

export class CourseStore {
  #courses;
  #categories;
  #slugByCategory;
  #activeCategory = ALL_CATEGORY;
  #query = '';
  #pageSize;
  #visibleCount;
  #listeners = new Set();

  /**
   * cохраняет данные каталога и инициализирует фильтрацию с пагинацией
   * @param courses
   * @param categories
   * @param param2
   * @param param2.pageSize
   */
  constructor(courses, categories, { pageSize = 9 } = {}) {
    this.#courses = courses;
    this.#categories = categories;
    this.#pageSize = pageSize;
    this.#visibleCount = pageSize;
    this.#slugByCategory = new Map(categories.map(({ name, slug }) => [name, slug]));
  }

  /**
   * Регистрирует слушатель и сразу передаёт ему текущее состояние
   * @param listener
   * @returns {function(): boolean}
   */
  subscribe(listener) {
    this.#listeners.add(listener);
    listener(this.getState());
    return () => this.#listeners.delete(listener);
  }

  /**
   * Обновляет активную категорию и сбрасывает видимую выборку.
   * @param name
   */
  selectCategory(name) {
    if (this.#activeCategory === name) return;
    this.#activeCategory = name;
    this.#resetPagination();
    this.#emit();
  }

  /**
   * Обновляет нормализованный поисковый запрос и сбрасывает пагинацию
   * @param value
   */
  search(value) {
    const next = value.trim().toLowerCase();
    if (this.#query === next) return;
    this.#query = next;
    this.#resetPagination();
    this.#emit();
  }

  /**
   * увеличивает число видимых курсов на еще одну страницу, согласно указанному в #pageSize
   */
  loadMore() {
    this.#visibleCount += this.#pageSize;
    this.#emit();
  }

  /**
   * Возвращает вычисленное состояние для фильтров, карточек и состояний для UI, по типу isEmpty или hasMore
   * @returns {{categories: *, courses: *, isEmpty: boolean, hasMore: boolean}}
   */
  getState() {
    const filtered = this.#courses.filter((course) => this.#matches(course));
    return {
      categories: this.#categoriesWithMeta(),
      courses: this.#decorate(filtered.slice(0, this.#visibleCount)),
      isEmpty: filtered.length === 0,
      hasMore: this.#visibleCount < filtered.length,
    };
  }

  /**
   * Уведомляет всех подписчиков о последнем вычисленном состоянии
   */
  #emit() {
    const state = this.getState();
    this.#listeners.forEach((listener) => listener(state));
  }

  /**
   * Сбрасывает количество видимых элементов до исходного размера страницы
   */
  #resetPagination() {
    this.#visibleCount = this.#pageSize;
  }

  /**
   * Проверяет, подходит ли курс под текущую категорию и поисковый запрос
   * @param course
   * @returns {boolean}
   */
  #matches(course) {
    const byCategory =
      this.#activeCategory === ALL_CATEGORY || course.category === this.#activeCategory;
    const byQuery = this.#query === '' || course.title.toLowerCase().includes(this.#query);
    return byCategory && byQuery;
  }

  /**
   * Добавляет каждой категории количество элементов и признак активности
   * @returns {{name: *, count: *, isActive: boolean}[]}
   */
  #categoriesWithMeta() {
    const names = [ALL_CATEGORY, ...this.#categories.map(({ name }) => name)];
    return names.map((name) => ({
      name,
      count: this.#countFor(name),
      isActive: name === this.#activeCategory,
    }));
  }

  /**
   * Возвращает общее количество курсов для указанной категории, либо для всех категорий, если указано ALL_CATEGORY
   * @param name
   * @returns {*}
   */
  #countFor(name) {
    return name === ALL_CATEGORY
      ? this.#courses.length
      : this.#courses.filter((course) => course.category === name).length;
  }

  /**
   * Добавляет к каждому видимому курсу slug его категории для удобства рендера карточки
   * @param courses
   * @returns {*}
   */
  #decorate(courses) {
    return courses.map((course) => ({
      ...course,
      slug: this.#slugByCategory.get(course.category),
    }));
  }
}
