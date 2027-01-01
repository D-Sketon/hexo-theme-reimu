(() => {
  const searchInput = _$("#reimu-search-input");
  const searchResult = _$("#reimu-hits");
  const pagination = _$("#reimu-pagination");
  const itemsPerPage = 10;
  let currentPage = 1;

  searchInput.insertAdjacentHTML(
    "beforeend",
    '<form id="search-form"><input type="text" id="search-text"></form>'
  );
  const baseUrl = window.REIMU_CONFIG?.relative;
  const searchUrl = baseUrl ? `${baseUrl}search.json`
    : "/search.json";
  let searchData = null;
  let searchPromise = null;
  const handleError = (error) =>
    console.error("There has been a problem with your fetch operation:", error);

  const loadSearch = () => {
    if (searchData) return Promise.resolve(searchData);
    if (!searchPromise) {
      searchPromise = fetch(searchUrl)
        .then((response) => {
          if (!response.ok) {
            throw new Error("Network response was not ok " + response.statusText);
          }
          return response.json();
        })
        .then((data) => {
          searchData = Array.isArray(data) ? data : [];
          return searchData;
        })
        .catch((error) => {
          searchPromise = null;
          throw error;
        });
    }
    return searchPromise;
  };

  _$("#search-form")
    .off("submit")
    .on("submit", (event) => {
      event.preventDefault();
      const inputText = _$("#search-text").value;
      searchResult.innerHTML = "";
      pagination.innerHTML = "";
      currentPage = 1;
      if (inputText) {
        loadSearch()
          .then((data) => {
            if (_$("#search-text").value !== inputText) return;
            const query = inputText.toLowerCase();
            const hits = data.filter((post) => {
              return (
                (post.title &&
                  post.title.toLowerCase().includes(query)) ||
                (post.content &&
                  post.content.toLowerCase().includes(query))
              );
            });

            const totalPages = Math.ceil(hits.length / itemsPerPage);
            pagination.insertAdjacentHTML(
              "beforeend",
              '<ul class="ais-Pagination-list pagination">'
            );
            for (let i = 1; i <= totalPages; i++) {
              const pageItem = document.createElement("li");
              pageItem.className =
                "ais-Pagination-item pagination-item ais-Pagination-item--page";
              pageItem.innerHTML = `<a class="ais-Pagination-link page-number" aria-label="Page ${i}" href="#">${i}</a>`;
              if (i === currentPage) {
                pageItem.classList.add(
                  "ais-Pagination-item--selected",
                  "current"
                );
              }
              pagination.querySelector("ul").appendChild(pageItem);
            }

            _$$(".page-number").forEach((element) => {
              element.off("click").on("click", (event) => {
                event.preventDefault();
                currentPage = Number(element.innerText);
                _$$(".ais-Pagination-item").forEach((element) => {
                  element.classList.remove(
                    "ais-Pagination-item--selected",
                    "current"
                  );
                });
                element.parentNode.classList.add(
                  "ais-Pagination-item--selected",
                  "current"
                );
                displayHits(hits, currentPage, itemsPerPage);
              });
            });

            displayHits(hits, currentPage, itemsPerPage);
          })
          .catch(handleError);
      }
    });

  function displayHits(hits, page, itemsPerPage) {
    searchResult.innerHTML = "";
    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    hits.slice(start, end).forEach((hit) => {
      const link = document.createElement("a");
      link.href = hit.url || "#";
      link.className = "reimu-hit-item-link";
      link.title = hit.title || "";
      link.textContent = hit.title || "";
      searchResult.appendChild(link);
    });
  }

  loadSearch().catch(handleError);
})();
