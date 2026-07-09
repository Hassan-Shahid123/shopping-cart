import App from "./App";
import Product from "./components/Products/Products.jsx";
import Cart from "./components/Cart/Cart.jsx";
import ErrorPage from "./components/ErrorPage/ErrorPage.jsx";

const routes = [
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />
  },
  {
    path: "/products",
    element: <Product />
  },
  {
    path: "/cart",
    element: <Cart />
  }
];

export default routes;