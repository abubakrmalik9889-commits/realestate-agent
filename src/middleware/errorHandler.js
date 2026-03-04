export const errorHandler = (err, req, res, next) => {
    console.error('ERROR:', err);

    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';
    const errorId = Date.now().toString();

    res.status(status).json({
        success: false,
        error: {
            message,
            errorId,
            timestamp: new Date().toISOString(),
            ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
        }
    });
};

export const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};
