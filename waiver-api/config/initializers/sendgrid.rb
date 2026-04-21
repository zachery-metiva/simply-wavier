if ENV["SENDGRID_API_KEY"].present?
  ActionMailer::Base.smtp_settings = {
    user_name:            "apikey",
    password:             ENV["SENDGRID_API_KEY"],
    domain:               URI.parse(ENV.fetch("APP_BASE_URL", "http://localhost")).host,
    address:              "smtp.sendgrid.net",
    port:                 587,
    authentication:       :plain,
    enable_starttls_auto: true
  }
  ActionMailer::Base.delivery_method = :smtp
end
