require_relative "boot"
require "rails/all"

Bundler.require(*Rails.groups)

module WaiverApi
  class Application < Rails::Application
    config.load_defaults 7.2
    config.api_only = true
    config.active_job.queue_adapter = :inline
    config.time_zone = "UTC"
    config.generators.system_tests = nil
  end
end
