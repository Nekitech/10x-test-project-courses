export class CourseRepository {
  #endpoint;

  /** Сохраняет API-адрес, с которого загружается список курсов. */
  constructor(endpoint) {
    this.#endpoint = endpoint;
  }

  /** Загружает курсы с удалённого API и возвращает распарсенный JSON. */
  async fetchCourses() {
    const response = await fetch(this.#endpoint);
    if (!response.ok) {
      throw new Error(`Failed to load courses (${response.status})`);
    }
    return response.json();
  }
}
