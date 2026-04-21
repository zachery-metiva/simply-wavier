Rails.application.config.middleware.insert_before 0, Rack::Cors do
  origins_list = ENV.fetch("FRONTEND_ORIGIN", "http://localhost:5173").split(",").map(&:strip)

  allow do
    origins(*origins_list)
    resource "/api/*",
             headers: :any,
             methods: [:get, :post, :options],
             credentials: false,
             max_age: 600
  end

  allow do
    origins "*"
    resource "/health", headers: :any, methods: [:get]
  end
end
