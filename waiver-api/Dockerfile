ARG RUBY_VERSION=3.3.4

# ---- base ----
FROM ruby:${RUBY_VERSION}-slim AS base

RUN apt-get update -qq && apt-get install -y \
    build-essential \
    libpq-dev \
    git \
    curl \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# ---- development ----
FROM base AS development

COPY Gemfile Gemfile.lock ./
RUN bundle install

COPY . .

EXPOSE 3000
CMD ["bash", "-c", "bundle exec rails db:prepare && bundle exec rails s -b 0.0.0.0"]

# ---- production ----
FROM base AS production

ENV BUNDLE_WITHOUT="development test"

COPY Gemfile Gemfile.lock ./
RUN bundle install --without development test

COPY . .

RUN bundle exec bootsnap precompile --gemfile app/ lib/ 2>/dev/null || true

EXPOSE 3000
CMD ["bash", "-c", "bundle exec rails db:migrate && bundle exec rails s -b 0.0.0.0 -e production"]
