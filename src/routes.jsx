import { lazy } from 'react'
import App from './App.jsx'
import Home from './pages/Home.jsx'
import {
  getStaticBlogPaths,
  getStaticDestinationPaths,
  getStaticPackagePaths,
} from './data/ssgStore.js'

// Code splitting per halaman untuk menjaga bundle awal tetap ringan.
const Packages = lazy(() => import('./pages/Packages.jsx'))
const PackageDetail = lazy(() => import('./pages/PackageDetail.jsx'))
const DestinationDetail = lazy(() => import('./pages/DestinationDetail.jsx'))
const Blog = lazy(() => import('./pages/Blog.jsx'))
const BlogDetail = lazy(() => import('./pages/BlogDetail.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Gallery = lazy(() => import('./pages/Gallery.jsx'))
const Testimonials = lazy(() => import('./pages/Testimonials.jsx'))
const Faq = lazy(() => import('./pages/Faq.jsx'))
const Terms = lazy(() => import('./pages/Terms.jsx'))
const Privacy = lazy(() => import('./pages/Privacy.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Manage = lazy(() => import('./pages/Manage.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

export const routes = [
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'paket', element: <Packages /> },
      {
        path: 'paket/:slug',
        element: <PackageDetail />,
        getStaticPaths: () => getStaticPackagePaths(),
      },
      {
        path: 'destinasi/:slug',
        element: <DestinationDetail />,
        getStaticPaths: () => getStaticDestinationPaths(),
      },
      { path: 'blog', element: <Blog /> },
      {
        path: 'blog/:slug',
        element: <BlogDetail />,
        getStaticPaths: () => getStaticBlogPaths(),
      },
      { path: 'tentang', element: <About /> },
      { path: 'galeri', element: <Gallery /> },
      { path: 'testimoni', element: <Testimonials /> },
      { path: 'faq', element: <Faq /> },
      { path: 'syarat-ketentuan', element: <Terms /> },
      { path: 'kebijakan-privasi', element: <Privacy /> },
      { path: 'kontak', element: <Contact /> },
      { path: 'kelola', element: <Manage /> },
      { path: 'login', element: <Manage /> },
      { path: '404', element: <NotFound /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]
