import "../..";

// Loaded late, like every real screen, so the order between the files is the real one too.
void import("./page").then(({ show }) => show());
