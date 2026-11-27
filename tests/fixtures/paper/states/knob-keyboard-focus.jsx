export default function Panel() {
  return (
    <div style={{ backgroundColor: '#030B12', boxShadow: '#1D2C38 0px 0px 0px 1px inset', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', flexShrink: '0', fontSize: '12px', fontSynthesis: 'none', lineHeight: '16px', MozOsxFontSmoothing: 'grayscale', overflowWrap: 'anywhere', WebkitFontSmoothing: 'antialiased', width: '640px' }}>
      <div style={{ borderRightColor: '#1D2C38', borderRightStyle: 'solid', borderRightWidth: '1px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', flexShrink: '0', height: 'fit-content', justifyContent: 'space-between', minHeight: '599px', paddingBlock: '20px', paddingInline: '24px', width: '640px' }}>
        <div style={{ alignItems: 'center', boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ boxSizing: 'border-box', color: '#F1F1F6', display: 'inline-block', fontFamily: '"IBM Plex Mono", system-ui, sans-serif', fontSize: '15.5px', letterSpacing: '0.168em', lineHeight: '20px' }}>
            keyboard focus / SPEED
          </div>
          <div style={{ boxSizing: 'border-box', color: '#9FAAB3', display: 'inline-block', fontFamily: '"IBM Plex Mono", system-ui, sans-serif', fontSize: '11px', letterSpacing: '0.14em', lineHeight: '16px' }}>
            4 CH · RNG 000–100
          </div>
        </div>
        <div style={{ alignItems: 'start', boxSizing: 'border-box', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-around', rowGap: '36px', width: '100%' }}>
          <div style={{ alignItems: 'center', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', flexShrink: '0', gap: '12px', width: '260px' }}>
            <div style={{ boxSizing: 'border-box', flexShrink: '0', height: '168px', position: 'relative', width: '168px' }}>
              <svg width="168" height="168" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', left: 0, top: 0, width: '168px', height: '168px', display: 'inline-block', filter: 'drop-shadow(#3D9BEA66 0px 0px 2px)' }}>
                <path d="M85.2 274.8 L67.6 292.4 M75.2 263.5 L55.7 279.1 M66.5 251.3 L45.4 264.6 M59.3 238.1 L36.7 249.0 M53.5 224.3 L29.9 232.5 M49.4 209.8 L25.0 215.4 M46.8 195.0 L22.0 197.8 M46.0 180.0 L21.0 180.0 M46.8 165.0 L22.0 162.2 M49.4 150.2 L25.0 144.6 M53.5 135.7 L29.9 127.5 M59.3 121.9 L36.7 111.0 M66.5 108.7 L45.4 95.4 M75.2 96.5 L55.7 80.9 M85.2 85.2 L67.6 67.6 M96.5 75.2 L80.9 55.7 M108.7 66.5 L95.4 45.4 M121.9 59.3 L111.0 36.7 M135.7 53.5 L127.5 29.9 M150.2 49.4 L144.6 25.0 M165.0 46.8 L162.2 22.0 M180.0 46.0 L180.0 21.0 M195.0 46.8 L197.8 22.0 M209.8 49.4 L215.4 25.0 M224.3 53.5 L232.5 29.9 M238.1 59.3 L249.0 36.7 M251.3 66.5 L264.6 45.4 M263.5 75.2 L279.1 55.7 M274.8 85.2 L292.4 67.6" fill="none" stroke="#F1F1F6" strokeWidth="5.5" />
                <path d="M284.8 96.5 L304.3 80.9 M293.5 108.7 L314.6 95.4 M300.7 121.9 L323.3 111.0 M306.5 135.7 L330.1 127.5 M310.6 150.2 L335.0 144.6 M313.2 165.0 L338.0 162.2 M314.0 180.0 L339.0 180.0 M313.2 195.0 L338.0 197.8 M310.6 209.8 L335.0 215.4 M306.5 224.3 L330.1 232.5 M300.7 238.1 L323.3 249.0 M293.5 251.3 L314.6 264.6 M284.8 263.5 L304.3 279.1 M274.8 274.8 L292.4 292.4" fill="none" stroke="#3D9BEA80" strokeWidth="5.5" />
              </svg>
              <div style={{ borderColor: '#3D9BEABF', borderRadius: '50%', borderStyle: 'solid', borderWidth: '1.5px', boxShadow: '#3D9BEA4D 0px 0px 4px', boxSizing: 'border-box', height: '115.7px', left: '26.1px', position: 'absolute', top: '26.1px', width: '115.7px' }} />
              <div style={{ backgroundImage: 'conic-gradient(in oklab from 0deg at 50% 50%, #3E7DB8 0%, #2C5E8D 2.78%, #20496F 5.56%, #245079 8.33%, #316799 11.11%, #3F80BC 13.89%, #3D7DB8 16.67%, #2F6394 19.44%, #224C74 22.22%, #1C4266 25%, #1F486F 27.78%, #245079 30.56%, #1D4469 33.33%, #102E4B 36.11%, #0A2540 38.89%, #0E2C48 41.67%, #20486F 44.44%, #346DA2 47.22%, #3E7DB8 50%, #2C5E8D 52.78%, #20496F 55.56%, #245079 58.33%, #316799 61.11%, #3F80BC 63.89%, #3D7DB8 66.67%, #2F6394 69.44%, #224C74 72.22%, #1C4266 75%, #1F486F 77.78%, #245079 80.56%, #1D4469 83.33%, #102E4B 86.11%, #0A2540 88.89%, #0E2C48 91.67%, #20486F 94.44%, #346DA2 97.22%, #3E7DB8 100%)', backgroundOrigin: 'border-box', borderColor: '#3D9BEA99', borderRadius: '50%', borderStyle: 'solid', borderWidth: '1px', boxShadow: '#BFE0FA4D 0px 1px 0px inset, #030B12 0px 0px 0px 1.5px inset, #A9D4F899 1px 1.25px 1px 2.3px inset, #030B12D9 -1px -1.25px 1.25px 2.3px inset, #030B12E6 0px 0px 22px inset, #3D9BEA40 0px 0px 4px, #030B12 3px 4px 5px, #030B12B3 0px 5px 12px', boxSizing: 'border-box', height: '106.4px', left: '30.8px', outline: '2px solid #E4F1FC', outlineOffset: '1px', position: 'absolute', top: '30.8px', width: '106.4px' }} />
              <svg width="168" height="168" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', left: 0, top: 0, width: '168px', height: '168px', display: 'inline-block' }}>
                <path d="M251.4 122.8 L266.6 110.6" transform="translate(2.2 2.2)" fill="none" stroke="#A9D4F88C" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M251.4 122.8 L266.6 110.6" fill="none" stroke="#030B12F2" strokeWidth="4.6" strokeLinecap="round" />
              </svg>
            </div>
            <div style={{ alignItems: 'baseline', boxSizing: 'border-box', display: 'flex', gap: '10px' }}>
              <div style={{ boxSizing: 'border-box', color: '#F1F1F6', fontFamily: '"IBM Plex Mono", system-ui, sans-serif', fontSize: '26.5px', lineHeight: '32px' }}>
                69
              </div>
              <div style={{ boxSizing: 'border-box', color: '#9FAAB3', fontFamily: '"IBM Plex Mono", system-ui, sans-serif', fontSize: '11px', letterSpacing: '0.14em', lineHeight: '16px' }}>
                SPEED
              </div>
            </div>
          </div>
          <div style={{ alignItems: 'center', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', flexShrink: '0', gap: '12px', width: '260px' }}>
            <div style={{ boxSizing: 'border-box', flexShrink: '0', height: '168px', position: 'relative', width: '168px' }}>
              <svg width="168" height="168" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', left: 0, top: 0, width: '168px', height: '168px', display: 'inline-block', filter: 'drop-shadow(#3D9BEA66 0px 0px 2px)' }}>
                <path d="M85.2 274.8 L67.6 292.4 M75.2 263.5 L55.7 279.1 M66.5 251.3 L45.4 264.6 M59.3 238.1 L36.7 249.0 M53.5 224.3 L29.9 232.5 M49.4 209.8 L25.0 215.4 M46.8 195.0 L22.0 197.8 M46.0 180.0 L21.0 180.0 M46.8 165.0 L22.0 162.2 M49.4 150.2 L25.0 144.6 M53.5 135.7 L29.9 127.5 M59.3 121.9 L36.7 111.0 M66.5 108.7 L45.4 95.4 M75.2 96.5 L55.7 80.9 M85.2 85.2 L67.6 67.6 M96.5 75.2 L80.9 55.7 M108.7 66.5 L95.4 45.4 M121.9 59.3 L111.0 36.7" fill="none" stroke="#F1F1F6" strokeWidth="5.5" />
                <path d="M135.7 53.5 L127.5 29.9 M150.2 49.4 L144.6 25.0 M165.0 46.8 L162.2 22.0 M180.0 46.0 L180.0 21.0 M195.0 46.8 L197.8 22.0 M209.8 49.4 L215.4 25.0 M224.3 53.5 L232.5 29.9 M238.1 59.3 L249.0 36.7 M251.3 66.5 L264.6 45.4 M263.5 75.2 L279.1 55.7 M274.8 85.2 L292.4 67.6 M284.8 96.5 L304.3 80.9 M293.5 108.7 L314.6 95.4 M300.7 121.9 L323.3 111.0 M306.5 135.7 L330.1 127.5 M310.6 150.2 L335.0 144.6 M313.2 165.0 L338.0 162.2 M314.0 180.0 L339.0 180.0 M313.2 195.0 L338.0 197.8 M310.6 209.8 L335.0 215.4 M306.5 224.3 L330.1 232.5 M300.7 238.1 L323.3 249.0 M293.5 251.3 L314.6 264.6 M284.8 263.5 L304.3 279.1 M274.8 274.8 L292.4 292.4" fill="none" stroke="#3D9BEA80" strokeWidth="5.5" />
              </svg>
              <div style={{ borderColor: '#3D9BEABF', borderRadius: '50%', borderStyle: 'solid', borderWidth: '1.5px', boxShadow: '#3D9BEA4D 0px 0px 4px', boxSizing: 'border-box', height: '115.7px', left: '26.1px', position: 'absolute', top: '26.1px', width: '115.7px' }} />
              <div style={{ backgroundImage: 'conic-gradient(in oklab from 0deg at 50% 50%, #3E7DB8 0%, #2C5E8D 2.78%, #20496F 5.56%, #245079 8.33%, #316799 11.11%, #3F80BC 13.89%, #3D7DB8 16.67%, #2F6394 19.44%, #224C74 22.22%, #1C4266 25%, #1F486F 27.78%, #245079 30.56%, #1D4469 33.33%, #102E4B 36.11%, #0A2540 38.89%, #0E2C48 41.67%, #20486F 44.44%, #346DA2 47.22%, #3E7DB8 50%, #2C5E8D 52.78%, #20496F 55.56%, #245079 58.33%, #316799 61.11%, #3F80BC 63.89%, #3D7DB8 66.67%, #2F6394 69.44%, #224C74 72.22%, #1C4266 75%, #1F486F 77.78%, #245079 80.56%, #1D4469 83.33%, #102E4B 86.11%, #0A2540 88.89%, #0E2C48 91.67%, #20486F 94.44%, #346DA2 97.22%, #3E7DB8 100%)', backgroundOrigin: 'border-box', borderColor: '#3D9BEA99', borderRadius: '50%', borderStyle: 'solid', borderWidth: '1px', boxShadow: '#BFE0FA4D 0px 1px 0px inset, #030B12 0px 0px 0px 1.5px inset, #A9D4F899 1px 1.25px 1px 2.3px inset, #030B12D9 -1px -1.25px 1.25px 2.3px inset, #030B12E6 0px 0px 22px inset, #3D9BEA40 0px 0px 4px, #030B12 3px 4px 5px, #030B12B3 0px 5px 12px', boxSizing: 'border-box', height: '106.4px', left: '30.8px', position: 'absolute', top: '30.8px', width: '106.4px' }} />
              <svg width="168" height="168" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', left: 0, top: 0, width: '168px', height: '168px', display: 'inline-block' }}>
                <path d="M146.3 94.9 L139.1 76.8" transform="translate(2.2 2.2)" fill="none" stroke="#A9D4F88C" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M146.3 94.9 L139.1 76.8" fill="none" stroke="#030B12F2" strokeWidth="4.6" strokeLinecap="round" />
              </svg>
            </div>
            <div style={{ alignItems: 'baseline', boxSizing: 'border-box', display: 'flex', gap: '10px' }}>
              <div style={{ boxSizing: 'border-box', color: '#F1F1F6', fontFamily: '"IBM Plex Mono", system-ui, sans-serif', fontSize: '26.5px', lineHeight: '32px' }}>
                42
              </div>
              <div style={{ boxSizing: 'border-box', color: '#9FAAB3', fontFamily: '"IBM Plex Mono", system-ui, sans-serif', fontSize: '11px', letterSpacing: '0.14em', lineHeight: '16px' }}>
                FEED
              </div>
            </div>
          </div>
          <div style={{ alignItems: 'center', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', flexShrink: '0', gap: '12px', width: '260px' }}>
            <div style={{ boxSizing: 'border-box', flexShrink: '0', height: '168px', position: 'relative', width: '168px' }}>
              <svg width="168" height="168" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', left: 0, top: 0, width: '168px', height: '168px', display: 'inline-block', filter: 'drop-shadow(#3D9BEA66 0px 0px 2px)' }}>
                <path d="M85.2 274.8 L67.6 292.4 M75.2 263.5 L55.7 279.1 M66.5 251.3 L45.4 264.6 M59.3 238.1 L36.7 249.0 M53.5 224.3 L29.9 232.5 M49.4 209.8 L25.0 215.4 M46.8 195.0 L22.0 197.8 M46.0 180.0 L21.0 180.0 M46.8 165.0 L22.0 162.2 M49.4 150.2 L25.0 144.6 M53.5 135.7 L29.9 127.5 M59.3 121.9 L36.7 111.0 M66.5 108.7 L45.4 95.4 M75.2 96.5 L55.7 80.9 M85.2 85.2 L67.6 67.6 M96.5 75.2 L80.9 55.7 M108.7 66.5 L95.4 45.4 M121.9 59.3 L111.0 36.7 M135.7 53.5 L127.5 29.9 M150.2 49.4 L144.6 25.0 M165.0 46.8 L162.2 22.0 M180.0 46.0 L180.0 21.0 M195.0 46.8 L197.8 22.0 M209.8 49.4 L215.4 25.0" fill="none" stroke="#F1F1F6" strokeWidth="5.5" />
                <path d="M224.3 53.5 L232.5 29.9 M238.1 59.3 L249.0 36.7 M251.3 66.5 L264.6 45.4 M263.5 75.2 L279.1 55.7 M274.8 85.2 L292.4 67.6 M284.8 96.5 L304.3 80.9 M293.5 108.7 L314.6 95.4 M300.7 121.9 L323.3 111.0 M306.5 135.7 L330.1 127.5 M310.6 150.2 L335.0 144.6 M313.2 165.0 L338.0 162.2 M314.0 180.0 L339.0 180.0 M313.2 195.0 L338.0 197.8 M310.6 209.8 L335.0 215.4 M306.5 224.3 L330.1 232.5 M300.7 238.1 L323.3 249.0 M293.5 251.3 L314.6 264.6 M284.8 263.5 L304.3 279.1 M274.8 274.8 L292.4 292.4" fill="none" stroke="#3D9BEA80" strokeWidth="5.5" />
              </svg>
              <div style={{ borderColor: '#3D9BEABF', borderRadius: '50%', borderStyle: 'solid', borderWidth: '1.5px', boxShadow: '#3D9BEA4D 0px 0px 4px', boxSizing: 'border-box', height: '115.7px', left: '26.1px', position: 'absolute', top: '26.1px', width: '115.7px' }} />
              <div style={{ backgroundImage: 'conic-gradient(in oklab from 0deg at 50% 50%, #3E7DB8 0%, #2C5E8D 2.78%, #20496F 5.56%, #245079 8.33%, #316799 11.11%, #3F80BC 13.89%, #3D7DB8 16.67%, #2F6394 19.44%, #224C74 22.22%, #1C4266 25%, #1F486F 27.78%, #245079 30.56%, #1D4469 33.33%, #102E4B 36.11%, #0A2540 38.89%, #0E2C48 41.67%, #20486F 44.44%, #346DA2 47.22%, #3E7DB8 50%, #2C5E8D 52.78%, #20496F 55.56%, #245079 58.33%, #316799 61.11%, #3F80BC 63.89%, #3D7DB8 66.67%, #2F6394 69.44%, #224C74 72.22%, #1C4266 75%, #1F486F 77.78%, #245079 80.56%, #1D4469 83.33%, #102E4B 86.11%, #0A2540 88.89%, #0E2C48 91.67%, #20486F 94.44%, #346DA2 97.22%, #3E7DB8 100%)', backgroundOrigin: 'border-box', borderColor: '#3D9BEA99', borderRadius: '50%', borderStyle: 'solid', borderWidth: '1px', boxShadow: '#BFE0FA4D 0px 1px 0px inset, #030B12 0px 0px 0px 1.5px inset, #A9D4F899 1px 1.25px 1px 2.3px inset, #030B12D9 -1px -1.25px 1.25px 2.3px inset, #030B12E6 0px 0px 22px inset, #3D9BEA40 0px 0px 4px, #030B12 3px 4px 5px, #030B12B3 0px 5px 12px', boxSizing: 'border-box', height: '106.4px', left: '30.8px', position: 'absolute', top: '30.8px', width: '106.4px' }} />
              <svg width="168" height="168" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', left: 0, top: 0, width: '168px', height: '168px', display: 'inline-block' }}>
                <path d="M201.4 91.0 L205.9 72.1" transform="translate(2.2 2.2)" fill="none" stroke="#A9D4F88C" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M201.4 91.0 L205.9 72.1" fill="none" stroke="#030B12F2" strokeWidth="4.6" strokeLinecap="round" />
              </svg>
            </div>
            <div style={{ alignItems: 'baseline', boxSizing: 'border-box', display: 'flex', gap: '10px' }}>
              <div style={{ boxSizing: 'border-box', color: '#F1F1F6', fontFamily: '"IBM Plex Mono", system-ui, sans-serif', fontSize: '26.5px', lineHeight: '32px' }}>
                55
              </div>
              <div style={{ boxSizing: 'border-box', color: '#9FAAB3', fontFamily: '"IBM Plex Mono", system-ui, sans-serif', fontSize: '11px', letterSpacing: '0.14em', lineHeight: '16px' }}>
                TORQUE
              </div>
            </div>
          </div>
          <div style={{ alignItems: 'center', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', flexShrink: '0', gap: '12px', width: '260px' }}>
            <div style={{ boxSizing: 'border-box', flexShrink: '0', height: '168px', position: 'relative', width: '168px' }}>
              <svg width="168" height="168" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', left: 0, top: 0, width: '168px', height: '168px', display: 'inline-block', filter: 'drop-shadow(#3D9BEA66 0px 0px 2px)' }}>
                <path d="M85.2 274.8 L67.6 292.4 M75.2 263.5 L55.7 279.1 M66.5 251.3 L45.4 264.6 M59.3 238.1 L36.7 249.0 M53.5 224.3 L29.9 232.5 M49.4 209.8 L25.0 215.4 M46.8 195.0 L22.0 197.8 M46.0 180.0 L21.0 180.0" fill="none" stroke="#F1F1F6" strokeWidth="5.5" />
                <path d="M46.8 165.0 L22.0 162.2 M49.4 150.2 L25.0 144.6 M53.5 135.7 L29.9 127.5 M59.3 121.9 L36.7 111.0 M66.5 108.7 L45.4 95.4 M75.2 96.5 L55.7 80.9 M85.2 85.2 L67.6 67.6 M96.5 75.2 L80.9 55.7 M108.7 66.5 L95.4 45.4 M121.9 59.3 L111.0 36.7 M135.7 53.5 L127.5 29.9 M150.2 49.4 L144.6 25.0 M165.0 46.8 L162.2 22.0 M180.0 46.0 L180.0 21.0 M195.0 46.8 L197.8 22.0 M209.8 49.4 L215.4 25.0 M224.3 53.5 L232.5 29.9 M238.1 59.3 L249.0 36.7 M251.3 66.5 L264.6 45.4 M263.5 75.2 L279.1 55.7 M274.8 85.2 L292.4 67.6 M284.8 96.5 L304.3 80.9 M293.5 108.7 L314.6 95.4 M300.7 121.9 L323.3 111.0 M306.5 135.7 L330.1 127.5 M310.6 150.2 L335.0 144.6 M313.2 165.0 L338.0 162.2 M314.0 180.0 L339.0 180.0 M313.2 195.0 L338.0 197.8 M310.6 209.8 L335.0 215.4 M306.5 224.3 L330.1 232.5 M300.7 238.1 L323.3 249.0 M293.5 251.3 L314.6 264.6 M284.8 263.5 L304.3 279.1 M274.8 274.8 L292.4 292.4" fill="none" stroke="#3D9BEA80" strokeWidth="5.5" />
              </svg>
              <div style={{ borderColor: '#3D9BEABF', borderRadius: '50%', borderStyle: 'solid', borderWidth: '1.5px', boxShadow: '#3D9BEA4D 0px 0px 4px', boxSizing: 'border-box', height: '115.7px', left: '26.1px', position: 'absolute', top: '26.1px', width: '115.7px' }} />
              <div style={{ backgroundImage: 'conic-gradient(in oklab from 0deg at 50% 50%, #3E7DB8 0%, #2C5E8D 2.78%, #20496F 5.56%, #245079 8.33%, #316799 11.11%, #3F80BC 13.89%, #3D7DB8 16.67%, #2F6394 19.44%, #224C74 22.22%, #1C4266 25%, #1F486F 27.78%, #245079 30.56%, #1D4469 33.33%, #102E4B 36.11%, #0A2540 38.89%, #0E2C48 41.67%, #20486F 44.44%, #346DA2 47.22%, #3E7DB8 50%, #2C5E8D 52.78%, #20496F 55.56%, #245079 58.33%, #316799 61.11%, #3F80BC 63.89%, #3D7DB8 66.67%, #2F6394 69.44%, #224C74 72.22%, #1C4266 75%, #1F486F 77.78%, #245079 80.56%, #1D4469 83.33%, #102E4B 86.11%, #0A2540 88.89%, #0E2C48 91.67%, #20486F 94.44%, #346DA2 97.22%, #3E7DB8 100%)', backgroundOrigin: 'border-box', borderColor: '#3D9BEA99', borderRadius: '50%', borderStyle: 'solid', borderWidth: '1px', boxShadow: '#BFE0FA4D 0px 1px 0px inset, #030B12 0px 0px 0px 1.5px inset, #A9D4F899 1px 1.25px 1px 2.3px inset, #030B12D9 -1px -1.25px 1.25px 2.3px inset, #030B12E6 0px 0px 22px inset, #3D9BEA40 0px 0px 4px, #030B12 3px 4px 5px, #030B12B3 0px 5px 12px', boxSizing: 'border-box', height: '106.4px', left: '30.8px', position: 'absolute', top: '30.8px', width: '106.4px' }} />
              <svg width="168" height="168" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', left: 0, top: 0, width: '168px', height: '168px', display: 'inline-block' }}>
                <path d="M88.7 174.3 L69.2 173.0" transform="translate(2.2 2.2)" fill="none" stroke="#A9D4F88C" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M88.7 174.3 L69.2 173.0" fill="none" stroke="#030B12F2" strokeWidth="4.6" strokeLinecap="round" />
              </svg>
            </div>
            <div style={{ alignItems: 'baseline', boxSizing: 'border-box', display: 'flex', gap: '10px' }}>
              <div style={{ boxSizing: 'border-box', color: '#F1F1F6', fontFamily: '"IBM Plex Mono", system-ui, sans-serif', fontSize: '26.5px', lineHeight: '32px' }}>
                18
              </div>
              <div style={{ boxSizing: 'border-box', color: '#9FAAB3', fontFamily: '"IBM Plex Mono", system-ui, sans-serif', fontSize: '11px', letterSpacing: '0.14em', lineHeight: '16px' }}>
                FLOW
              </div>
            </div>
          </div>
        </div>
        <div style={{ boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ boxSizing: 'border-box', color: '#9FAAB3', display: 'inline-block', fontFamily: '"IBM Plex Mono", system-ui, sans-serif', fontSize: '11px', letterSpacing: '0.14em', lineHeight: '16px' }}>
            STEP 010
          </div>
          <div style={{ boxSizing: 'border-box', color: '#9FAAB3', display: 'inline-block', fontFamily: '"IBM Plex Mono", system-ui, sans-serif', fontSize: '11px', letterSpacing: '0.14em', lineHeight: '16px' }}>
            TOL ±020
          </div>
        </div>
      </div>
    </div>
  );
}
