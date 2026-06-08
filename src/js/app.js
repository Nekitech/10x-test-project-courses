import { CATEGORIES } from './config.js';
import { COURSES_ENDPOINT } from './endpoint.js';
import { CourseStore } from './CourseStore.js';
import { CatalogView } from './CatalogView.js';
import { CourseRepository } from './CourseRepository.js';
import { debounce } from './utils.js';

const refs = {
  filters: document.getElementById('filters'),
  grid: document.getElementById('grid'),
  status: document.getElementById('status'),
  empty: document.getElementById('empty'),
  loadMore: document.getElementById('load-more'),
  searchForm: document.getElementById('search-form'),
  searchInput: document.getElementById('search-input'),
};

// получаем инстанс репозитория, где расположено наше апи к mock серверу
const repository = new CourseRepository(COURSES_ENDPOINT);

let store = null;

/**
 * Определяем класс для взаимодействия с DOM'ом
 * принимает в конструкторе ссылки на DOM-элементы и функции-обработчики событий, которые будут вызываться при взаимодействии пользователя с UI
 * Здесь оставляем исключительно слой работы с DOM'ом, чтобы не мешать это с бизнес-логикой
 */
const view = new CatalogView(refs, {
  onSelectCategory: (name) => store?.selectCategory(name),
  onSearch: debounce((value) => store?.search(value), 250),
  onLoadMore: () => store?.loadMore(),
});

/** Запускает приложение, загружает курсы и связывает store с view */
async function bootstrap() {
  view.showLoading();
  try {
    // Получаем список курсов один раз. Так как в контесте данного тех задания не предполагается, что у нас
    // могут быть большие объемы данных, то мы не реализуем пагинацию на уровне API, а будем загружать все курсы и фильтровать их уже на клиенте
    const courses = await repository.fetchCourses();

    // инициализация инстанса с бизнес логикой по работе с курсами, категориями и состояниями для UI,
    // который будет подписан на изменения состояния и обновлять UI при каждом изменении
    store = new CourseStore(courses, CATEGORIES, { pageSize: 9 });
    store.subscribe((state) => view.render(state));
  } catch (error) {
    view.showError();
  }
}

bootstrap();
