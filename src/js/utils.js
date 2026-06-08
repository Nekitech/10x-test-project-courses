/**
 * Дебаунс функций, для уменьшении затраты ресурсов на перерендер при поиске
 * @param fn
 * @param wait
 * @returns {(function(...[*]): void)|*}
 */
export function debounce(fn, wait) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}
