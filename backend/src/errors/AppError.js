class AppError extends Error {
    constructor(status, title, detail, type = 'about:blank', errors = undefined) {
        super(detail);
        this.status = status;
        this.title = title;
        this.detail = detail;
        this.type = type;
        this.errors = errors;
    }
}

module.exports = AppError;