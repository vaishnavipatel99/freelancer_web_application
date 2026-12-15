
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import request from "../../utils/request.utils";
import "./Marketplace.scss";

const API_SERVER = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_SERVER}${image.startsWith("/") ? "" : "/"}${image}`;
};

const Marketplace = () => {

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();


  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);

  // const [searchInput, setSearchInput] = useState("");
  // const [categoryInput, setCategoryInput] = useState("");
  const [searchInput, setSearchInput] = useState(
    () => searchParams.get("search") || ""
  );

  const [categoryInput, setCategoryInput] = useState(
    () => searchParams.get("categoryId") || ""
  );

  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");

  // const [filters, setFilters] = useState({
  //   search: "",
  //   categoryId: "",
  //   min: "",
  //   max: "",
  // });
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    categoryId: searchParams.get("categoryId") || "",
    min: searchParams.get("min") || "",
    max: searchParams.get("max") || "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCategories = useCallback(async () => {
    try {
      const response = await request.get("/categories");
      setCategories(response.data.data || []);
    } catch (err) {
      console.error("Fetch categories error:", err);
    }
  }, []);

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (filters.search.trim()) {
        params.search = filters.search.trim();
      }

      if (filters.categoryId) {
        params.categoryId = filters.categoryId;
      }

      if (filters.min !== "") {
        params.min = filters.min;
      }

      if (filters.max !== "") {
        params.max = filters.max;
      }

      const response = await request.get("/services", { params });
      setServices(response.data.data || []);
    } catch (err) {
      console.error("Fetch marketplace services error:", err);
      // setError(
      //   err.response?.data?.message ||
      //   err.response?.data?.error ||
      //   "Unable to load services. Please try again."
      // );
      toast.error(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to load services. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const handleSearch = (e) => {
    e.preventDefault();

    const min = minPriceInput.trim();
    const max = maxPriceInput.trim();

    if (
      (min !== "" && (!Number.isFinite(Number(min)) || Number(min) < 0)) ||
      (max !== "" && (!Number.isFinite(Number(max)) || Number(max) < 0))
    ) {
      // setError("Please enter valid non-negative prices.");
      toast.warning("Please enter valid non-negative prices.");
      return;
    }

    if (min !== "" && max !== "" && Number(min) > Number(max)) {
      // setError("Minimum price cannot be greater than maximum price.");
      toast.warning("Minimum price cannot be greater than maximum price.");
      return;
    }

    setFilters({
      search: searchInput,
      categoryId: categoryInput,
      min,
      max,
    });
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setCategoryInput("");
    setMinPriceInput("");
    setMaxPriceInput("");

    setFilters({
      search: "",
      categoryId: "",
      min: "",
      max: "",
    });
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  return (
    <main className="marketplace-page">
      <section className="marketplace-hero">
        <div className="marketplace-hero-content">
          <span className="marketplace-eyebrow">
            Skillora MARKETPLACE
          </span>

          <h1>Find the right service for your next idea.</h1>

          <p>
            Explore services from talented freelancers and find the
            expertise your project needs.
          </p>
        </div>

        <div className="marketplace-hero-decoration" aria-hidden="true">
          <span>✦</span>
          <span>✧</span>
          <span>✦</span>
        </div>
      </section>

      <section className="marketplace-content">
        <div className="marketplace-heading">
          <div>
            <h2>Explore Services</h2>
            <p>Discover services that match your requirements.</p>
          </div>

          <span className="marketplace-result-count">
            {loading
              ? "Loading services..."
              : `${services.length} ${services.length === 1 ? "service" : "services"
              } found`}
          </span>
        </div>

        <form className="marketplace-filters" onSubmit={handleSearch}>
          <div className="marketplace-filter-field marketplace-search-field">
            <label htmlFor="marketplace-search">Search services</label>

            <div className="marketplace-search-input">
              <span aria-hidden="true">⌕</span>
              <input
                id="marketplace-search"
                type="search"
                placeholder="e.g. React website, logo design..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
          </div>

          <div className="marketplace-filter-field">
            <label htmlFor="marketplace-category">Category</label>

            <select
              id="marketplace-category"
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value)}
            >
              <option value="">All categories</option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.categoryName}
                </option>
              ))}
            </select>
          </div>

          <div className="marketplace-filter-field">
            <label htmlFor="marketplace-min-price">Min price (₹)</label>

            <input
              id="marketplace-min-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="Min"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
            />
          </div>

          <div className="marketplace-filter-field">
            <label htmlFor="marketplace-max-price">Max price (₹)</label>

            <input
              id="marketplace-max-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="Max"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
            />
          </div>

          <div className="marketplace-filter-actions">
            <button className="marketplace-search-btn" type="submit">
              Search
            </button>

            <button
              className="marketplace-clear-btn"
              type="button"
              onClick={handleClearFilters}
            >
              Clear
            </button>
          </div>
        </form>

        {error && (
          <div className="marketplace-alert" role="alert">
            <span>{error}</span>
            <button type="button" onClick={fetchServices}>
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="marketplace-state">
            <div className="marketplace-spinner" />
            <h3>Finding services for you...</h3>
            <p>Please wait while we load the marketplace.</p>
          </div>
        ) : services.length === 0 ? (
          <div className="marketplace-state marketplace-empty">
            <div className="marketplace-empty-icon">⌕</div>
            <h3>No services found</h3>
            <p>
              Try another keyword, select a different category, or adjust
              your price range.
            </p>
            <button
              type="button"
              className="marketplace-search-btn"
              onClick={handleClearFilters}
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="marketplace-service-grid">
            {services.map((service) => {
              const freelancer = service.freelancerId;
              const category = service.categoryId;
              const image = service.images?.[0];
              const freelancerId =
                typeof freelancer === "object" ? freelancer?._id : freelancer;

              return (
                <article className="marketplace-service-card" key={service._id}>
                  <button
                    type="button"
                    className="marketplace-card-image"
                    onClick={() => navigate(`/service/${service._id}`)}
                    aria-label={`View ${service.title}`}
                  >
                    {image ? (
                      <img
                        src={getImageUrl(image)}
                        alt={service.title}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="marketplace-image-placeholder">
                        <span>✦</span>
                        <small>Skillora Service</small>
                      </div>
                    )}

                    <span className="marketplace-image-label">
                      {category?.categoryName || "General"}
                    </span>
                  </button>

                  <div className="marketplace-card-body">
                    <div className="marketplace-freelancer">
                      {freelancer?.profileImage ? (
                        <img
                          className="marketplace-avatar"
                          src={getImageUrl(freelancer.profileImage)}
                          alt={freelancer.name || "Freelancer"}
                        />
                      ) : (
                        <div className="marketplace-avatar marketplace-avatar-placeholder">
                          {(freelancer?.name || "F")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                      )}

                      <div className="marketplace-freelancer-info">
                        <span className="marketplace-freelancer-name">
                          {freelancer?.name || "Freelancer"}
                        </span>

                        {freelancer?.location && (
                          <span className="marketplace-location">
                            {freelancer.location}
                          </span>
                        )}
                      </div>

                      {freelancerId && (
                        <button
                          type="button"
                          className="marketplace-profile-link"
                          onClick={() =>
                            navigate(`/freelancer/${freelancerId}`)
                          }
                        >
                          Profile
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      className="marketplace-service-title"
                      onClick={() => navigate(`/service/${service._id}`)}
                    >
                      {service.title}
                    </button>

                    <p className="marketplace-service-description">
                      {service.description}
                    </p>

                    <div className="marketplace-service-meta">
                      <span>
                        <span aria-hidden="true">◷</span>
                        {service.deliveryTime} days delivery
                      </span>

                      <span>
                        <span aria-hidden="true">↻</span>
                        {service.revisions ?? 0} revisions
                      </span>
                    </div>

                    <div className="marketplace-card-footer">
                      <div className="marketplace-price">
                        <span>Starting at</span>
                        <strong>₹{formatPrice(service.price)}</strong>
                      </div>

                      <button
                        type="button"
                        className="marketplace-details-btn"
                        onClick={() => navigate(`/service/${service._id}`)}
                      >
                        View Details <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

export default Marketplace;
