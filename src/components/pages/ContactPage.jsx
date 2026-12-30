'use client';

import OfficeMap from '@/components/sections/OfficeMap';
import { OFFICE_ADDRESS, OFFICE_DIRECTIONS } from '@/lib/contact';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock, MessageCircle } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import ContactBriefForm from '@/components/ui/ContactBriefForm';
import { announceWhatsAppOpen, WHATSAPP_URL } from '@/lib/contact';

const ContactPage = () => {
  const contactInfo = [
    {
      icon: Mail,
      title: 'Email Us',
      value: 'codeversebuild@gmail.com',
      link: 'mailto:codeversebuild@gmail.com'
    },
    {
      icon: Phone,
      title: 'Call Us',
      value: '+977 976-245-4572',
      link: 'tel:+9779762454572'
    },
    {
      icon: MessageCircle,
      title: 'WhatsApp',
      value: '+977 982-855-6757',
      link: WHATSAPP_URL
    },
    {
      icon: MapPin,
      title: 'Visit Us',
      value: OFFICE_ADDRESS,
      link: OFFICE_DIRECTIONS
    },
    {
      icon: Clock,
      title: 'Working Hours',
      value: 'Sun - Fri: 9AM - 6PM',
      link: '#'
    }
  ];


  return (
    <div className="contact-page min-h-screen bg-white">
      <PageHeader
        badge="Contact Us"
        title="Let's talk about"
        titleHighlight="your next project."
        description="Have a project in mind? We'd love to hear about it. Get in touch and let's discuss how we can help bring your vision to life."
      />

      {/* Contact Section */}
      <section className="contact-workspace py-16 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="contact-workspace__grid grid lg:grid-cols-5 gap-12 lg:gap-16">
            {/* Contact Info */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="contact-info-panel"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Get in Touch
                </h2>
                <p className="text-gray-600 mb-8">
                  We&apos;re here to help and answer any questions you might have. 
                  We look forward to hearing from you.
                </p>

                <div className="contact-info-list space-y-6 mb-10">
                  {contactInfo.map((info, index) => (
                    <motion.a
                      key={index}
                      href={info.link === '#' ? undefined : info.link}
                      target={info.link.startsWith('http') ? '_blank' : undefined}
                      rel={info.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                      onClick={info.title === 'WhatsApp' ? announceWhatsAppOpen : undefined}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="contact-info-item flex items-start gap-4 group"
                    >
                      <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                        <info.icon className="w-5 h-5 text-primary-600" />
                      </div>
                      <div className="contact-info-value">
                        <div className="text-sm text-gray-500">{info.title}</div>
                        <div className="text-gray-900 font-medium group-hover:text-primary-600 transition-colors">
                          {info.value}
                        </div>
                      </div>
                    </motion.a>
                  ))}
                </div>

                {/* Quick Actions - Call & WhatsApp */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                    Quick Contact
                  </h3>
                  <div className="contact-quick-actions flex gap-3 mb-8">
                    <motion.a
                      href="tel:+9779762454572"
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/25"
                    >
                      <Phone className="w-5 h-5" />
                      Call Now
                    </motion.a>
                    <motion.a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={announceWhatsAppOpen}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-green-700 text-white font-semibold rounded-xl hover:bg-green-700 transition-all shadow-lg shadow-green-600/25"
                    >
                      <MessageCircle className="w-5 h-5" />
                      WhatsApp
                    </motion.a>
                  </div>
                </div>

              </motion.div>
            </div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-3 order-first lg:order-last"
            >
              <ContactBriefForm />
            </motion.div>
          </div>
        </div>
      </section>
      <OfficeMap />


    </div>
  );
};

export default ContactPage;
