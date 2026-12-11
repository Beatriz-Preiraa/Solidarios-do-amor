
import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header.jsx";
import RouteMetadata from "./components/RouteMetadata.jsx";
import Footer from "./components/Footer.jsx";
import WhatsAppButton from "./components/WhatsAppButton.jsx";

import Home from "./pages/Home.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import PhotosPage from "./pages/PhotosPage.jsx";
import AdminPhotosPage from "./pages/AdminPhotosPage.jsx";
import AdminLoginPage from "./pages/AdminLoginPage.jsx";
import AdminPasswordResetPage from "./pages/AdminPasswordResetPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import AdminRafflePage from "./pages/AdminRafflePage.jsx";
import RafflePage from "./pages/RafflePage.jsx";
import OngInfoPage from "./pages/OngInfoPage.jsx";
import InformationPage from "./pages/InformationPage.jsx";
import NotFound from "./pages/NotFound.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import AdminContactPage from "./pages/AdminContactPage.jsx";
import AdminIntegratedCrmPage from "./pages/AdminIntegratedCrmPage.jsx";
import AdminWorkspacePage from "./pages/AdminWorkspacePage.jsx";
import DonationChoicePage from "./pages/DonationChoicePage.jsx";
import AdminOperationsPage from "./pages/AdminOperationsPage.jsx";
import VolunteerSignupPage from "./pages/VolunteerSignupPage";
import AdminBannersPage from "./pages/AdminBannersPage.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);

    // Com navegação SPA, o foco vai ao conteúdo recém-carregado.
    // Evita que leitores de tela permaneçam no menu da página anterior.
    const frame = window.requestAnimationFrame(() => {
      const main = document.getElementById("conteudo");

      if (main) {
        main.setAttribute("tabindex", "-1");
        main.focus({ preventScroll: true });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <RouteMetadata />

      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>

      <Header />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sobre" element={<AboutPage />} />
        <Route path="/projetos" element={<ProjectsPage />} />
        <Route path="/rifa-online" element={<RafflePage />} />
        <Route path="/informacoes" element={<OngInfoPage />} />
        <Route path="/fotos" element={<PhotosPage />} />

        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin/esqueci-senha"
          element={<AdminPasswordResetPage mode="forgot" />}
        />
        <Route
          path="/admin/redefinir-senha"
          element={<AdminPasswordResetPage mode="reset" />}
        />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/fotos" element={<AdminPhotosPage />} />
        <Route path="/admin/rifa" element={<AdminRafflePage />} />

        <Route
          path="/admin/crm"
          element={<AdminWorkspacePage section="overview" />}
        />
        <Route
          path="/admin/crm/:section"
          element={<AdminIntegratedCrmPage />}
        />
        <Route
          path="/admin/doadores"
          element={<AdminWorkspacePage section="donors" />}
        />
        <Route
          path="/admin/projetos"
          element={<AdminWorkspacePage section="projects" />}
        />
        <Route
          path="/admin/conteudo"
          element={<AdminWorkspacePage section="content" />}
        />
        <Route
          path="/admin/usuarios"
          element={<AdminWorkspacePage section="users" />}
        />

        <Route
          path="/admin/operacoes/voluntarios"
          element={<AdminOperationsPage section="voluntarios" />}
        />
        <Route
          path="/admin/operacoes/campanhas"
          element={<AdminOperationsPage section="campanhas" />}
        />
        <Route
          path="/admin/operacoes/financeiro"
          element={<AdminOperationsPage section="financeiro" />}
        />
        <Route
          path="/admin/operacoes/relatorios"
          element={<AdminOperationsPage section="relatorios" />}
        />

        <Route path="/voluntariado" element={<VolunteerSignupPage />} />
        <Route path="/contato" element={<ContactPage />} />
        <Route path="/doar" element={<DonationChoicePage />} />

        <Route
          path="/politica-de-privacidade"
          element={<InformationPage page="privacidade" />}
        />
        <Route
          path="/termos-de-uso"
          element={<InformationPage page="termos" />}
        />

        <Route path="*" element={<NotFound />} />
        <Route path="/admin/banners" element={<AdminBannersPage />} />
      </Routes>

      <Footer />
      <WhatsAppButton />
    </>
  );
}
