fn main() {
    // Without this a new migration alone does not rebuild the program that carries it.
    println!("cargo:rerun-if-changed=migrations");
}
