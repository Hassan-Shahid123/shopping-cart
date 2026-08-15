import App from "./App";
import Product from "./components/Products/Products.jsx";
import Cart from "./components/Cart/Cart.jsx";
import ErrorPage from "./components/ErrorPage/ErrorPage.jsx";
import ProductDetail from "./components/ProductDetail/ProductDetail.jsx";
import Login from "./components/Login/Login.jsx";
import Register from "./components/Register/Register.jsx";
import Account from "./components/Account/Account.jsx";
import Checkout from "./components/Checkout/Checkout.jsx";
import OrderDetail from "./components/OrderDetail/OrderDetail.jsx";
import Orders from "./components/Orders/Orders.jsx";
import Wishlist from "./components/Wishlist/Wishlist.jsx";
import AuthGuard from "./components/AuthGuard/AuthGuard.jsx";
import AdminGuard from "./components/AdminGuard/AdminGuard.jsx";
import AdminProducts from "./components/Admin/AdminProducts.jsx";
import ProductForm from "./components/Admin/ProductForm.jsx";

const routes = [
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/products",
    element: (
      <AuthGuard>
        <Product />
      </AuthGuard>
    ),
  },
  {
    path: "/cart",
    element: (
      <AuthGuard>
        <Cart />
      </AuthGuard>
    ),
  },
  {
    path: "/account",
    element: (
      <AuthGuard>
        <Account />
      </AuthGuard>
    ),
  },
  {
    path: "/checkout",
    element: (
      <AuthGuard>
        <Checkout />
      </AuthGuard>
    ),
  },
  {
    path: "/orders/:id",
    element: (
      <AuthGuard>
        <OrderDetail />
      </AuthGuard>
    ),
  },
  {
    path: "/orders",
    element: (
      <AuthGuard>
        <Orders />
      </AuthGuard>
    ),
  },
  {
    path: "/wishlist",
    element: (
      <AuthGuard>
        <Wishlist />
      </AuthGuard>
    ),
  },
  {
    path: "/admin/products",
    element: (
      <AdminGuard>
        <AdminProducts />
      </AdminGuard>
    ),
  },
  {
    path: "/admin/products/new",
    element: (
      <AdminGuard>
        <ProductForm />
      </AdminGuard>
    ),
  },
  {
    path: "/admin/products/:id/edit",
    element: (
      <AdminGuard>
        <ProductForm />
      </AdminGuard>
    ),
  },
  {
    path: "/products/:id",
    element: (
      <AuthGuard>
        <ProductDetail />
      </AuthGuard>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
];

export default routes;
