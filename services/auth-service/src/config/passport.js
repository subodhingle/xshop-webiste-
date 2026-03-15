const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const { getPool } = require('../db/postgres');

function setupPassport(passport) {
  passport.use(new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET
    },
    async (payload, done) => {
      try {
        const pool = getPool();
        const { rows } = await pool.query('SELECT * FROM users WHERE id = $1 AND is_active = true', [payload.userId]);
        if (!rows[0]) return done(null, false);
        return done(null, rows[0]);
      } catch (err) {
        return done(err, false);
      }
    }
  ));

  passport.use(new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: '/auth/google/callback'
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const pool = getPool();
        const email = profile.emails[0].value;
        let { rows } = await pool.query('SELECT * FROM users WHERE google_id = $1 OR email = $2', [profile.id, email]);
        if (rows[0]) {
          await pool.query('UPDATE users SET google_id = $1, is_verified = true WHERE id = $2', [profile.id, rows[0].id]);
          return done(null, rows[0]);
        }
        const result = await pool.query(
          'INSERT INTO users (email, google_id, first_name, last_name, avatar_url, is_verified) VALUES ($1,$2,$3,$4,$5,true) RETURNING *',
          [email, profile.id, profile.name.givenName, profile.name.familyName, profile.photos[0]?.value]
        );
        return done(null, result.rows[0]);
      } catch (err) {
        return done(err, null);
      }
    }
  ));
}

module.exports = { setupPassport };
