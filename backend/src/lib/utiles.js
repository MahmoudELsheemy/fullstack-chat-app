import jwt from "jsonwebtoken";

export const generateToken = (user, res) => {
    const token = jwt.sign(
        {
            _id: user._id,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "30d",
        }
    );
    res.cookie("jwt", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== "development",
        sameSite: "strict",
        maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    return token;
};

// export const isAuth = (req, res, next) => {
//     const authorization = req.headers.authorization;
//     if (authorization) {
//         const token = authorization.slice(7, authorization.length);
//         jwt.verify(token, process.env.JWT_SECRET, (err, decode) => {
//             if (err) {
//                 res.status(401).send({ message: "Invalid Token" });
//             } else {
//                 req.user = decode;
//                 next();
//             }
//         });
//     } else {
//         res.status(401).send({ message: "No Token" });
//     }
// };