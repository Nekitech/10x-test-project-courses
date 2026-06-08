export class CatalogView {
  #refs;
  #handlers;

  /**
   * инициализирует ссылки на DOM-элементы и привязывает обработчики UI-событий, переданные в аргументах
   * @param refs
   * @param handlers
   */
  constructor(refs, handlers) {
    this.#refs = refs;
    this.#handlers = handlers;
    this.#bindEvents();
  }

  /**
   * Рендерит текущее состояние каталога, включая фильтры и карточки курсов
   * @param state
   */
  render(state) {
    this.#refs.status.hidden = true;
    this.#renderFilters(state.categories);
    this.#renderCourses(state.courses);
    this.#refs.empty.hidden = !state.isEmpty;
    this.#refs.loadMore.hidden = !state.hasMore;
  }

  /**
   * Показывает состояние загрузки, пока список курсов запрашивается с API
   */
  showLoading() {
    this.#setStatus('Loading courses…');
  }

  /**
   * Показывает сообщение об ошибке вместо содержимого каталога, если загрузка курсов с API выкинула ошибку
   * @param message
   */
  showError(message = 'Something went wrong while loading courses. Please try again.') {
    this.#setStatus(message);
  }

  /**
   * Заменяет содержимое каталога одним статусным сообщением и скрывает остальные элементы UI
   * @param text
   */
  #setStatus(text) {
    this.#refs.grid.replaceChildren();
    this.#refs.empty.hidden = true;
    this.#refs.loadMore.hidden = true;
    this.#refs.status.textContent = text;
    this.#refs.status.hidden = false;
  }

  /**
   * Подписывает UI на события поиска, фильтрации и пагинации
   */
  #bindEvents() {
    const { searchForm, searchInput, loadMore, filters } = this.#refs;

    searchForm.addEventListener('submit', (event) => event.preventDefault());
    searchInput.addEventListener('input', (event) =>
      this.#handlers.onSearch(event.target.value)
    );
    loadMore.addEventListener('click', () => this.#handlers.onLoadMore());
    filters.addEventListener('click', (event) => {
      const button = event.target.closest('.filters__button');
      if (button) this.#handlers.onSelectCategory(button.dataset.category);
    });
  }

  /** Рендерит кнопки фильтров с количеством и активным состоянием. */
  #renderFilters(categories) {
    const fragment = document.createDocumentFragment();
    categories.forEach((category) => fragment.appendChild(this.#createFilter(category)));
    this.#refs.filters.replaceChildren(fragment);
  }

  /** Рендерит текущий видимый список карточек курсов. */
  #renderCourses(courses) {
    const fragment = document.createDocumentFragment();
    courses.forEach((course) => fragment.appendChild(this.#createCard(course)));
    this.#refs.grid.replaceChildren(fragment);
  }

  /** Создаёт кнопку одного фильтра по категории. */
  #createFilter({ name, count, isActive }) {
    const item = this.#el('li', 'filters__item');
    const button = this.#el('button', 'filters__button');

    button.type = 'button';
    button.dataset.category = name;
    button.textContent = name;
    button.setAttribute('aria-pressed', String(isActive));
    button.classList.toggle('filters__button--active', isActive);

    button.appendChild(this.#el('sup', 'filters__count', String(count)));
    item.appendChild(button);
    return item;
  }

  /** Создаёт DOM-элемент карточки курса из переданных данных. */
  #createCard(course) {
    const card = this.#el('article', 'card');

    const media = this.#el('div', 'card__image card__image--loading');
    const image = this.#el('img');
    image.src = course.image;
    image.alt = course.title;
    image.loading = 'lazy';
    const onImageSettled = () => media.classList.remove('card__image--loading');
    image.addEventListener('load', onImageSettled, { once: true });
    image.addEventListener('error', onImageSettled, { once: true });
    media.appendChild(image);

    const body = this.#el('div', 'card__body');
    const badge = this.#el('span', `card__badge card__badge--${course.slug}`, course.category);
    const title = this.#el('h3', 'card__title', course.title);

    const meta = this.#el('p', 'card__meta');
    const price = this.#el('span', 'card__price', `$${course.price}`);
    const separator = this.#el('span', 'card__sep');
    separator.setAttribute('aria-hidden', 'true');
    const author = this.#el('span', 'card__author', `by ${course.author}`);

    meta.append(price, separator, author);
    body.append(badge, title, meta);
    card.append(media, body);
    return card;
  }

  /** Создаёт DOM-элемент с необязательными классом и текстом. */
  #el(tag, className = '', text = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
}
