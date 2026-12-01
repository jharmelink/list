module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Commit bodies and footers in this repo are written as unwrapped paragraphs.
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};
