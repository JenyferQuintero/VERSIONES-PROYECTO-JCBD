import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, Outlet } from 'react-router-dom';
import axios from 'axios';
import { FaMagnifyingGlass, FaPowerOff } from "react-icons/fa6";
import { FiAlignJustify } from "react-icons/fi";
import {
  FcHome,
  FcAssistant,
  FcBusinessman,
  FcAutomatic,
  FcAnswers,
  FcCustomerSupport,
  FcExpired,
  FcGenealogy,
  FcBullish,
  FcConferenceCall,
  FcPortraitMode,
  FcOrganization,
} from "react-icons/fc";
import { FaRegClock, FaCheckCircle, FaHistory } from "react-icons/fa";
import styles from '../styles/EncuestaSatisfaccion.module.css';
import Logo from "../imagenes/logo proyecto color.jpeg";
import Logoempresarial from "../imagenes/logo empresarial.png";
import ChatbotIcon from "../imagenes/img chatbot.png";

const EncuestaSatisfaccion = () => {
  // Estados del componente
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  
  // Estados del formulario
  const [calificacion, setCalificacion] = useState("");
  const [comentario, setComentario] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [ticketInfo, setTicketInfo] = useState(null);
  
  const { surveyId } = useParams();
  const navigate = useNavigate();
  const nombre = localStorage.getItem("nombre");
  const userRole = localStorage.getItem("rol");
  const isAdminOrTech = ["administrador", "tecnico"].includes(userRole);

  // Handlers del menú
  const toggleChat = () => setIsChatOpen(!isChatOpen);
  const toggleMenu = () => setIsMenuExpanded(!isMenuExpanded);
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const toggleSupport = () => {
    setIsSupportOpen(!isSupportOpen);
    setIsAdminOpen(false);
    setIsConfigOpen(false);
  };

  const toggleAdmin = () => {
    setIsAdminOpen(!isAdminOpen);
    setIsSupportOpen(false);
    setIsConfigOpen(false);
  };

  const toggleConfig = () => {
    setIsConfigOpen(!isConfigOpen);
    setIsSupportOpen(false);
    setIsAdminOpen(false);
  };

  // Cargar datos del ticket
  useEffect(() => {
    const fetchTicketData = async () => {
      try {
        if (!localStorage.getItem("token")) {
          navigate("/EncuestaSatisfaccion/:surveyId");
          return;
        }

        const response = await axios.get(
          `http://localhost:5000/api/tickets/${surveyId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`
            }
          }
        );
        
        if (response.data) {
          setTicketInfo(response.data);
        }
      } catch (err) {
        console.error("Error al cargar datos del ticket:", err);
        if (err.response?.status === 401) {
          navigate("/EncuestaSatisfaccion/:surveyId");
        }
      }
    };

    fetchTicketData();
  }, [surveyId, navigate]);

  // Función para enviar la encuesta
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validación básica
    if (!calificacion) {
      setError("Por favor seleccione una calificación");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await axios.post(
        `http://localhost:5000/api/encuestasatisfaccion`,
        {
          ticketId: surveyId,
          calificacion: parseInt(calificacion),
          comentario,
          fecha: new Date().toISOString(),
          usuario: nombre || "Anónimo"
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      if (response.status === 200) {
        setSubmitSuccess(true);
        // Redirigir después de 3 segundos
        setTimeout(() => {
          navigate("/Tickets");
        }, 3000);
      }
    } catch (err) {
      console.error("Error al enviar encuesta:", err);
      setError(err.response?.data?.message || "Error al enviar la encuesta");
      
      if (err.response?.status === 401) {
        navigate("/EncuestaSatisfaccion/:surveyId");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Navegación según rol
  const getRouteByRole = (section) => {
    if (section === 'inicio') {
      if (userRole === 'administrador') {
        return '/HomeAdmiPage';
      } else if (userRole === 'tecnico') {
        return '/HomeTecnicoPage';
      } else {
        return '/home';
      }
    } else if (section === 'crear-caso') {
      if (userRole === 'administrador') {
        return '/CrearCasoAdmin';
      } else if (userRole === 'tecnico') {
        return '/CrearCasoAdmin';
      } else {
        return '/CrearCasoUse';
      }
    } else if (section === "tickets") return "/Tickets";
    return "/";
  };

  // Renderizar menú según el rol
  const renderMenuByRole = () => {
    switch (userRole) {
      case 'administrador':
        return (
          <ul className={styles.menuIconos}>
            <li className={styles.iconosMenu}>
              <Link to="/HomeAdmiPage" className={styles.linkSinSubrayado}>
                <FcHome className={styles.menuIcon} />
                <span className={styles.menuText}>Inicio</span>
              </Link>
            </li>

            <li className={styles.iconosMenu}>
              <div className={styles.linkSinSubrayado} onClick={toggleSupport}>
                <FcAssistant className={styles.menuIcon} />
                <span className={styles.menuText}> Soporte</span>
              </div>
              <ul className={`${styles.submenu} ${isSupportOpen ? styles.showSubmenu : ''}`}>
                <li>
                  <Link to="/Tickets" className={styles.submenuLink}>
                    <FcAnswers className={styles.menuIcon} />
                    <span className={styles.menuText}>Tickets</span>
                  </Link>
                </li>
                <li>
                  <Link to="/CrearCasoAdmin" className={styles.submenuLink}>
                    <FcCustomerSupport className={styles.menuIcon} />
                    <span className={styles.menuText}>Crear Caso</span>
                  </Link>
                </li>

                <li>
                  <Link to="/Estadisticas" className={styles.submenuLink}>
                    <FcBullish className={styles.menuIcon} />
                    <span className={styles.menuText}>Estadísticas</span>
                  </Link>
                </li>
              </ul>
            </li>

            <li className={styles.iconosMenu}>
              <div className={styles.linkSinSubrayado} onClick={toggleAdmin}>
                <FcBusinessman className={styles.menuIcon} />
                <span className={styles.menuText}> Administración</span>
              </div>
              <ul className={`${styles.submenu} ${isAdminOpen ? styles.showSubmenu : ''}`}>
                <li>
                  <Link to="/Usuarios" className={styles.submenuLink}>
                    <FcPortraitMode className={styles.menuIcon} />
                    <span className={styles.menuText}> Usuarios</span>
                  </Link>
                </li>
                <li>
                  <Link to="/Grupos" className={styles.submenuLink}>
                    <FcConferenceCall className={styles.menuIcon} />
                    <span className={styles.menuText}> Grupos</span>
                  </Link>
                </li>
                <li>
                  <Link to="/Entidades" className={styles.submenuLink}>
                    <FcOrganization className={styles.menuIcon} />
                    <span className={styles.menuText}> Entidades</span>
                  </Link>
                </li>
              </ul>
            </li>

            <li className={styles.iconosMenu}>
              <div className={styles.linkSinSubrayado} onClick={toggleConfig}>
                <FcAutomatic className={styles.menuIcon} />
                <span className={styles.menuText}> Configuración</span>
              </div>
              <ul className={`${styles.submenu} ${isConfigOpen ? styles.showSubmenu : ''}`}>
                <li>
                  <Link to="/Categorias" className={styles.submenuLink}>
                    <FcGenealogy className={styles.menuIcon} />
                    <span className={styles.menuText}>Categorias</span>
                  </Link>
                </li>
              </ul>
            </li>
          </ul>
        );

      case 'tecnico':
        return (
          <ul className={styles.menuIconos}>
            <li className={styles.iconosMenu}>
              <Link to="/HomeTecnicoPage" className={styles.linkSinSubrayado}>
                <FcHome className={styles.menuIcon} />
                <span className={styles.menuText}>Inicio</span>
              </Link>
            </li>

            <li className={styles.iconosMenu}>
              <div className={styles.linkSinSubrayado} onClick={toggleSupport}>
                <FcAssistant className={styles.menuIcon} />
                <span className={styles.menuText}> Soporte</span>
              </div>
              <ul className={`${styles.submenu} ${isSupportOpen ? styles.showSubmenu : ''}`}>
                <li>
                  <Link to="/Tickets" className={styles.submenuLink}>
                    <FcAnswers className={styles.menuIcon} />
                    <span className={styles.menuText}>Tickets</span>
                  </Link>
                </li>
                <li>
                  <Link to="/CrearCasoAdmin" className={styles.submenuLink}>
                    <FcCustomerSupport className={styles.menuIcon} />
                    <span className={styles.menuText}>Crear Caso</span>
                  </Link>
                </li>
              </ul>
            </li>

            <li className={styles.iconosMenu}>
              <div className={styles.linkSinSubrayado} onClick={toggleAdmin}>
                <FcBusinessman className={styles.menuIcon} />
                <span className={styles.menuText}> Administración</span>
              </div>
              <ul className={`${styles.submenu} ${isAdminOpen ? styles.showSubmenu : ''}`}>
                <li>
                  <Link to="/Usuarios" className={styles.submenuLink}>
                    <FcPortraitMode className={styles.menuIcon} />
                    <span className={styles.menuText}> Usuarios</span>
                  </Link>
                </li>
              </ul>
            </li>
          </ul>
        );

      case 'usuario':
      default:
        return (
          <ul className={styles.menuIconos}>
            <li className={styles.iconosMenu}>
              <Link to="/home" className={styles.linkSinSubrayado}>
                <FcHome className={styles.menuIcon} />
                <span className={styles.menuText}>Inicio</span>
              </Link>
            </li>

            <li className={styles.iconosMenu}>
              <Link to="/Tickets" className={styles.linkSinSubrayado}>
                <FcAnswers className={styles.menuIcon} />
                <span className={styles.menuText}>Tickets</span>
              </Link>
            </li>

            <li className={styles.iconosMenu}>
              <Link to="/CrearCasoUse" className={styles.linkSinSubrayado}>
                <FcCustomerSupport className={styles.menuIcon} />
                <span className={styles.menuText}>Crear Caso</span>
              </Link>
            </li>
          </ul>
        );
    }
  };

  return (
    <div className={styles.containerPrincipal}>
      

      <div className={styles.containerColumnas} style={{ marginLeft: isMenuExpanded ? "200px" : "60px" }}>
        <div className={styles.encuestaContainer}>
          <h1>Encuesta de Satisfacción - Ticket #{surveyId}</h1>
          
          {ticketInfo && (
            <div className={styles.ticketInfo}>
              <h3>Información del Ticket</h3>
              <p><strong>Título:</strong> {ticketInfo.titulo}</p>
              <p><strong>Descripción:</strong> {ticketInfo.descripcion}</p>
              <p><strong>Estado:</strong> {ticketInfo.estado}</p>
              <p><strong>Fecha de creación:</strong> {new Date(ticketInfo.fecha_creacion).toLocaleDateString()}</p>
            </div>
          )}
          
          {submitSuccess ? (
            <div className={styles.successMessage}>
              <FaCheckCircle className={styles.successIcon} />
              <p>¡Gracias por tu feedback! La encuesta ha sido enviada correctamente.</p>
              <p>Redirigiendo a la página de tickets...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label>¿Cómo calificaría el servicio recibido?</label>
                <select 
                  value={calificacion}
                  onChange={(e) => setCalificacion(e.target.value)}
                  required
                  className={error && !calificacion ? styles.errorInput : ""}
                >
                  <option value="">Seleccione una calificación...</option>
                  <option value="5">⭐️⭐️⭐️⭐️⭐️ Excelente (5)</option>
                  <option value="4">⭐️⭐️⭐️⭐️ Muy Bueno (4)</option>
                  <option value="3">⭐️⭐️⭐️ Bueno (3)</option>
                  <option value="2">⭐️⭐️ Regular (2)</option>
                  <option value="1">⭐️ Deficiente (1)</option>
                </select>
                {error && !calificacion && (
                  <span className={styles.errorText}>{error}</span>
                )}
              </div>

              <div className={styles.formGroup}>
                <label>Comentarios adicionales:</label>
                <textarea
                  rows="4"
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="(Opcional) ¿Algo que nos quieras comentar sobre el servicio recibido?"
                />
              </div>

              {error && calificacion && (
                <div className={styles.errorMessage}>
                  <p>{error}</p>
                </div>
              )}

              <button 
                type="submit" 
                onClick={() => navigate("/Tickets")}
                className={styles.submitButton}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <FaRegClock className={styles.loadingIcon} />
                    Enviando...
                  </>
                ) : (
                  "Enviar Encuesta"
                )}
              </button>
            </form>
          )}
        </div>
      </div>


    </div>
  );
};

export default EncuestaSatisfaccion;