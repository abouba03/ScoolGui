export const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fr-GN", {
        style: "currency",
        currency: "GNF",
        minimumFractionDigits: 0 // Le GNF n'utilise généralement pas de décimales
    }).format(price);
};
