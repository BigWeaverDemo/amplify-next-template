FROM base-custom-mcp-image:latest

WORKDIR /app

# Copy dependency files first for layer caching
COPY package.json package-lock.json ./

# Install dependencies (using npm install since lock file may need updating with new test deps)
RUN npm install

# Copy application code
COPY . .

# Run tests
CMD ["npm", "test"]
