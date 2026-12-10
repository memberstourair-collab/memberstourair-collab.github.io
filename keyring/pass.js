/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: keyring/pass.js
  Origin: MTA-ORIGIN-20261209-62B21139
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html
*/
/* ===========================================================================
   MEMBERS Tour · MAN TO MAN — 스마트 여행 키링 패스 (NFC / QR)
   손님용: ?keyring=<payload> · ?keyring=demo · #keyring=demo
   인솔자용: ?keyring=admin  (패스 생성기 · URL 복사 · QR PNG 다운로드)
   한 파일로 두 사이트(memberstourkorea.com · mantomankorea.com)에서 같이 씁니다.
   화면·스타일은 이 스크립트가 스스로 붙이므로 사이트 CSS 를 건드리지 않습니다.
   =========================================================================== */
(function () {
  'use strict';
  var V = '20261204a';

  /* ---- 0. QR 엔진 (qrcode-generator 1.4.4 · MIT · Kazuhiko Arase) -------- */
  //---------------------------------------------------------------------
  //
  // QR Code Generator for JavaScript
  //
  // Copyright (c) 2009 Kazuhiko Arase
  //
  // URL: http://www.d-project.com/
  //
  // Licensed under the MIT license:
  //  http://www.opensource.org/licenses/mit-license.php
  //
  // The word 'QR Code' is registered trademark of
  // DENSO WAVE INCORPORATED
  //  http://www.denso-wave.com/qrcode/faqpatent-e.html
  //
  //---------------------------------------------------------------------

  var qrcode = function() {

    //---------------------------------------------------------------------
    // qrcode
    //---------------------------------------------------------------------

    /**
     * qrcode
     * @param typeNumber 1 to 40
     * @param errorCorrectionLevel 'L','M','Q','H'
     */
    var qrcode = function(typeNumber, errorCorrectionLevel) {

      var PAD0 = 0xEC;
      var PAD1 = 0x11;

      var _typeNumber = typeNumber;
      var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
      var _modules = null;
      var _moduleCount = 0;
      var _dataCache = null;
      var _dataList = [];

      var _this = {};

      var makeImpl = function(test, maskPattern) {

        _moduleCount = _typeNumber * 4 + 17;
        _modules = function(moduleCount) {
          var modules = new Array(moduleCount);
          for (var row = 0; row < moduleCount; row += 1) {
            modules[row] = new Array(moduleCount);
            for (var col = 0; col < moduleCount; col += 1) {
              modules[row][col] = null;
            }
          }
          return modules;
        }(_moduleCount);

        setupPositionProbePattern(0, 0);
        setupPositionProbePattern(_moduleCount - 7, 0);
        setupPositionProbePattern(0, _moduleCount - 7);
        setupPositionAdjustPattern();
        setupTimingPattern();
        setupTypeInfo(test, maskPattern);

        if (_typeNumber >= 7) {
          setupTypeNumber(test);
        }

        if (_dataCache == null) {
          _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
        }

        mapData(_dataCache, maskPattern);
      };

      var setupPositionProbePattern = function(row, col) {

        for (var r = -1; r <= 7; r += 1) {

          if (row + r <= -1 || _moduleCount <= row + r) continue;

          for (var c = -1; c <= 7; c += 1) {

            if (col + c <= -1 || _moduleCount <= col + c) continue;

            if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
                || (0 <= c && c <= 6 && (r == 0 || r == 6) )
                || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
              _modules[row + r][col + c] = true;
            } else {
              _modules[row + r][col + c] = false;
            }
          }
        }
      };

      var getBestMaskPattern = function() {

        var minLostPoint = 0;
        var pattern = 0;

        for (var i = 0; i < 8; i += 1) {

          makeImpl(true, i);

          var lostPoint = QRUtil.getLostPoint(_this);

          if (i == 0 || minLostPoint > lostPoint) {
            minLostPoint = lostPoint;
            pattern = i;
          }
        }

        return pattern;
      };

      var setupTimingPattern = function() {

        for (var r = 8; r < _moduleCount - 8; r += 1) {
          if (_modules[r][6] != null) {
            continue;
          }
          _modules[r][6] = (r % 2 == 0);
        }

        for (var c = 8; c < _moduleCount - 8; c += 1) {
          if (_modules[6][c] != null) {
            continue;
          }
          _modules[6][c] = (c % 2 == 0);
        }
      };

      var setupPositionAdjustPattern = function() {

        var pos = QRUtil.getPatternPosition(_typeNumber);

        for (var i = 0; i < pos.length; i += 1) {

          for (var j = 0; j < pos.length; j += 1) {

            var row = pos[i];
            var col = pos[j];

            if (_modules[row][col] != null) {
              continue;
            }

            for (var r = -2; r <= 2; r += 1) {

              for (var c = -2; c <= 2; c += 1) {

                if (r == -2 || r == 2 || c == -2 || c == 2
                    || (r == 0 && c == 0) ) {
                  _modules[row + r][col + c] = true;
                } else {
                  _modules[row + r][col + c] = false;
                }
              }
            }
          }
        }
      };

      var setupTypeNumber = function(test) {

        var bits = QRUtil.getBCHTypeNumber(_typeNumber);

        for (var i = 0; i < 18; i += 1) {
          var mod = (!test && ( (bits >> i) & 1) == 1);
          _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
        }

        for (var i = 0; i < 18; i += 1) {
          var mod = (!test && ( (bits >> i) & 1) == 1);
          _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
        }
      };

      var setupTypeInfo = function(test, maskPattern) {

        var data = (_errorCorrectionLevel << 3) | maskPattern;
        var bits = QRUtil.getBCHTypeInfo(data);

        // vertical
        for (var i = 0; i < 15; i += 1) {

          var mod = (!test && ( (bits >> i) & 1) == 1);

          if (i < 6) {
            _modules[i][8] = mod;
          } else if (i < 8) {
            _modules[i + 1][8] = mod;
          } else {
            _modules[_moduleCount - 15 + i][8] = mod;
          }
        }

        // horizontal
        for (var i = 0; i < 15; i += 1) {

          var mod = (!test && ( (bits >> i) & 1) == 1);

          if (i < 8) {
            _modules[8][_moduleCount - i - 1] = mod;
          } else if (i < 9) {
            _modules[8][15 - i - 1 + 1] = mod;
          } else {
            _modules[8][15 - i - 1] = mod;
          }
        }

        // fixed module
        _modules[_moduleCount - 8][8] = (!test);
      };

      var mapData = function(data, maskPattern) {

        var inc = -1;
        var row = _moduleCount - 1;
        var bitIndex = 7;
        var byteIndex = 0;
        var maskFunc = QRUtil.getMaskFunction(maskPattern);

        for (var col = _moduleCount - 1; col > 0; col -= 2) {

          if (col == 6) col -= 1;

          while (true) {

            for (var c = 0; c < 2; c += 1) {

              if (_modules[row][col - c] == null) {

                var dark = false;

                if (byteIndex < data.length) {
                  dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
                }

                var mask = maskFunc(row, col - c);

                if (mask) {
                  dark = !dark;
                }

                _modules[row][col - c] = dark;
                bitIndex -= 1;

                if (bitIndex == -1) {
                  byteIndex += 1;
                  bitIndex = 7;
                }
              }
            }

            row += inc;

            if (row < 0 || _moduleCount <= row) {
              row -= inc;
              inc = -inc;
              break;
            }
          }
        }
      };

      var createBytes = function(buffer, rsBlocks) {

        var offset = 0;

        var maxDcCount = 0;
        var maxEcCount = 0;

        var dcdata = new Array(rsBlocks.length);
        var ecdata = new Array(rsBlocks.length);

        for (var r = 0; r < rsBlocks.length; r += 1) {

          var dcCount = rsBlocks[r].dataCount;
          var ecCount = rsBlocks[r].totalCount - dcCount;

          maxDcCount = Math.max(maxDcCount, dcCount);
          maxEcCount = Math.max(maxEcCount, ecCount);

          dcdata[r] = new Array(dcCount);

          for (var i = 0; i < dcdata[r].length; i += 1) {
            dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
          }
          offset += dcCount;

          var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
          var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

          var modPoly = rawPoly.mod(rsPoly);
          ecdata[r] = new Array(rsPoly.getLength() - 1);
          for (var i = 0; i < ecdata[r].length; i += 1) {
            var modIndex = i + modPoly.getLength() - ecdata[r].length;
            ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
          }
        }

        var totalCodeCount = 0;
        for (var i = 0; i < rsBlocks.length; i += 1) {
          totalCodeCount += rsBlocks[i].totalCount;
        }

        var data = new Array(totalCodeCount);
        var index = 0;

        for (var i = 0; i < maxDcCount; i += 1) {
          for (var r = 0; r < rsBlocks.length; r += 1) {
            if (i < dcdata[r].length) {
              data[index] = dcdata[r][i];
              index += 1;
            }
          }
        }

        for (var i = 0; i < maxEcCount; i += 1) {
          for (var r = 0; r < rsBlocks.length; r += 1) {
            if (i < ecdata[r].length) {
              data[index] = ecdata[r][i];
              index += 1;
            }
          }
        }

        return data;
      };

      var createData = function(typeNumber, errorCorrectionLevel, dataList) {

        var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

        var buffer = qrBitBuffer();

        for (var i = 0; i < dataList.length; i += 1) {
          var data = dataList[i];
          buffer.put(data.getMode(), 4);
          buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
          data.write(buffer);
        }

        // calc num max data.
        var totalDataCount = 0;
        for (var i = 0; i < rsBlocks.length; i += 1) {
          totalDataCount += rsBlocks[i].dataCount;
        }

        if (buffer.getLengthInBits() > totalDataCount * 8) {
          throw 'code length overflow. ('
            + buffer.getLengthInBits()
            + '>'
            + totalDataCount * 8
            + ')';
        }

        // end code
        if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
          buffer.put(0, 4);
        }

        // padding
        while (buffer.getLengthInBits() % 8 != 0) {
          buffer.putBit(false);
        }

        // padding
        while (true) {

          if (buffer.getLengthInBits() >= totalDataCount * 8) {
            break;
          }
          buffer.put(PAD0, 8);

          if (buffer.getLengthInBits() >= totalDataCount * 8) {
            break;
          }
          buffer.put(PAD1, 8);
        }

        return createBytes(buffer, rsBlocks);
      };

      _this.addData = function(data, mode) {

        mode = mode || 'Byte';

        var newData = null;

        switch(mode) {
        case 'Numeric' :
          newData = qrNumber(data);
          break;
        case 'Alphanumeric' :
          newData = qrAlphaNum(data);
          break;
        case 'Byte' :
          newData = qr8BitByte(data);
          break;
        case 'Kanji' :
          newData = qrKanji(data);
          break;
        default :
          throw 'mode:' + mode;
        }

        _dataList.push(newData);
        _dataCache = null;
      };

      _this.isDark = function(row, col) {
        if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
          throw row + ',' + col;
        }
        return _modules[row][col];
      };

      _this.getModuleCount = function() {
        return _moduleCount;
      };

      _this.make = function() {
        if (_typeNumber < 1) {
          var typeNumber = 1;

          for (; typeNumber < 40; typeNumber++) {
            var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
            var buffer = qrBitBuffer();

            for (var i = 0; i < _dataList.length; i++) {
              var data = _dataList[i];
              buffer.put(data.getMode(), 4);
              buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
              data.write(buffer);
            }

            var totalDataCount = 0;
            for (var i = 0; i < rsBlocks.length; i++) {
              totalDataCount += rsBlocks[i].dataCount;
            }

            if (buffer.getLengthInBits() <= totalDataCount * 8) {
              break;
            }
          }

          _typeNumber = typeNumber;
        }

        makeImpl(false, getBestMaskPattern() );
      };

      _this.createTableTag = function(cellSize, margin) {

        cellSize = cellSize || 2;
        margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

        var qrHtml = '';

        qrHtml += '<table style="';
        qrHtml += ' border-width: 0px; border-style: none;';
        qrHtml += ' border-collapse: collapse;';
        qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
        qrHtml += '">';
        qrHtml += '<tbody>';

        for (var r = 0; r < _this.getModuleCount(); r += 1) {

          qrHtml += '<tr>';

          for (var c = 0; c < _this.getModuleCount(); c += 1) {
            qrHtml += '<td style="';
            qrHtml += ' border-width: 0px; border-style: none;';
            qrHtml += ' border-collapse: collapse;';
            qrHtml += ' padding: 0px; margin: 0px;';
            qrHtml += ' width: ' + cellSize + 'px;';
            qrHtml += ' height: ' + cellSize + 'px;';
            qrHtml += ' background-color: ';
            qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
            qrHtml += ';';
            qrHtml += '"/>';
          }

          qrHtml += '</tr>';
        }

        qrHtml += '</tbody>';
        qrHtml += '</table>';

        return qrHtml;
      };

      _this.createSvgTag = function(cellSize, margin, alt, title) {

        var opts = {};
        if (typeof arguments[0] == 'object') {
          // Called by options.
          opts = arguments[0];
          // overwrite cellSize and margin.
          cellSize = opts.cellSize;
          margin = opts.margin;
          alt = opts.alt;
          title = opts.title;
        }

        cellSize = cellSize || 2;
        margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

        // Compose alt property surrogate
        alt = (typeof alt === 'string') ? {text: alt} : alt || {};
        alt.text = alt.text || null;
        alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

        // Compose title property surrogate
        title = (typeof title === 'string') ? {text: title} : title || {};
        title.text = title.text || null;
        title.id = (title.text) ? title.id || 'qrcode-title' : null;

        var size = _this.getModuleCount() * cellSize + margin * 2;
        var c, mc, r, mr, qrSvg='', rect;

        rect = 'l' + cellSize + ',0 0,' + cellSize +
          ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

        qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
        qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
        qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
        qrSvg += ' preserveAspectRatio="xMinYMin meet"';
        qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
            escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
        qrSvg += '>';
        qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
            escapeXml(title.text) + '</title>' : '';
        qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
            escapeXml(alt.text) + '</description>' : '';
        qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
        qrSvg += '<path d="';

        for (r = 0; r < _this.getModuleCount(); r += 1) {
          mr = r * cellSize + margin;
          for (c = 0; c < _this.getModuleCount(); c += 1) {
            if (_this.isDark(r, c) ) {
              mc = c*cellSize+margin;
              qrSvg += 'M' + mc + ',' + mr + rect;
            }
          }
        }

        qrSvg += '" stroke="transparent" fill="black"/>';
        qrSvg += '</svg>';

        return qrSvg;
      };

      _this.createDataURL = function(cellSize, margin) {

        cellSize = cellSize || 2;
        margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

        var size = _this.getModuleCount() * cellSize + margin * 2;
        var min = margin;
        var max = size - margin;

        return createDataURL(size, size, function(x, y) {
          if (min <= x && x < max && min <= y && y < max) {
            var c = Math.floor( (x - min) / cellSize);
            var r = Math.floor( (y - min) / cellSize);
            return _this.isDark(r, c)? 0 : 1;
          } else {
            return 1;
          }
        } );
      };

      _this.createImgTag = function(cellSize, margin, alt) {

        cellSize = cellSize || 2;
        margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

        var size = _this.getModuleCount() * cellSize + margin * 2;

        var img = '';
        img += '<img';
        img += '\u0020src="';
        img += _this.createDataURL(cellSize, margin);
        img += '"';
        img += '\u0020width="';
        img += size;
        img += '"';
        img += '\u0020height="';
        img += size;
        img += '"';
        if (alt) {
          img += '\u0020alt="';
          img += escapeXml(alt);
          img += '"';
        }
        img += '/>';

        return img;
      };

      var escapeXml = function(s) {
        var escaped = '';
        for (var i = 0; i < s.length; i += 1) {
          var c = s.charAt(i);
          switch(c) {
          case '<': escaped += '&lt;'; break;
          case '>': escaped += '&gt;'; break;
          case '&': escaped += '&amp;'; break;
          case '"': escaped += '&quot;'; break;
          default : escaped += c; break;
          }
        }
        return escaped;
      };

      var _createHalfASCII = function(margin) {
        var cellSize = 1;
        margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

        var size = _this.getModuleCount() * cellSize + margin * 2;
        var min = margin;
        var max = size - margin;

        var y, x, r1, r2, p;

        var blocks = {
          '██': '█',
          '█ ': '▀',
          ' █': '▄',
          '  ': ' '
        };

        var blocksLastLineNoMargin = {
          '██': '▀',
          '█ ': '▀',
          ' █': ' ',
          '  ': ' '
        };

        var ascii = '';
        for (y = 0; y < size; y += 2) {
          r1 = Math.floor((y - min) / cellSize);
          r2 = Math.floor((y + 1 - min) / cellSize);
          for (x = 0; x < size; x += 1) {
            p = '█';

            if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
              p = ' ';
            }

            if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
              p += ' ';
            }
            else {
              p += '█';
            }

            // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
            ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
          }

          ascii += '\n';
        }

        if (size % 2 && margin > 0) {
          return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
        }

        return ascii.substring(0, ascii.length-1);
      };

      _this.createASCII = function(cellSize, margin) {
        cellSize = cellSize || 1;

        if (cellSize < 2) {
          return _createHalfASCII(margin);
        }

        cellSize -= 1;
        margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

        var size = _this.getModuleCount() * cellSize + margin * 2;
        var min = margin;
        var max = size - margin;

        var y, x, r, p;

        var white = Array(cellSize+1).join('██');
        var black = Array(cellSize+1).join('  ');

        var ascii = '';
        var line = '';
        for (y = 0; y < size; y += 1) {
          r = Math.floor( (y - min) / cellSize);
          line = '';
          for (x = 0; x < size; x += 1) {
            p = 1;

            if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
              p = 0;
            }

            // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
            line += p ? white : black;
          }

          for (r = 0; r < cellSize; r += 1) {
            ascii += line + '\n';
          }
        }

        return ascii.substring(0, ascii.length-1);
      };

      _this.renderTo2dContext = function(context, cellSize) {
        cellSize = cellSize || 2;
        var length = _this.getModuleCount();
        for (var row = 0; row < length; row++) {
          for (var col = 0; col < length; col++) {
            context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
            context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
          }
        }
      }

      return _this;
    };

    //---------------------------------------------------------------------
    // qrcode.stringToBytes
    //---------------------------------------------------------------------

    qrcode.stringToBytesFuncs = {
      'default' : function(s) {
        var bytes = [];
        for (var i = 0; i < s.length; i += 1) {
          var c = s.charCodeAt(i);
          bytes.push(c & 0xff);
        }
        return bytes;
      }
    };

    qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

    //---------------------------------------------------------------------
    // qrcode.createStringToBytes
    //---------------------------------------------------------------------

    /**
     * @param unicodeData base64 string of byte array.
     * [16bit Unicode],[16bit Bytes], ...
     * @param numChars
     */
    qrcode.createStringToBytes = function(unicodeData, numChars) {

      // create conversion map.

      var unicodeMap = function() {

        var bin = base64DecodeInputStream(unicodeData);
        var read = function() {
          var b = bin.read();
          if (b == -1) throw 'eof';
          return b;
        };

        var count = 0;
        var unicodeMap = {};
        while (true) {
          var b0 = bin.read();
          if (b0 == -1) break;
          var b1 = read();
          var b2 = read();
          var b3 = read();
          var k = String.fromCharCode( (b0 << 8) | b1);
          var v = (b2 << 8) | b3;
          unicodeMap[k] = v;
          count += 1;
        }
        if (count != numChars) {
          throw count + ' != ' + numChars;
        }

        return unicodeMap;
      }();

      var unknownChar = '?'.charCodeAt(0);

      return function(s) {
        var bytes = [];
        for (var i = 0; i < s.length; i += 1) {
          var c = s.charCodeAt(i);
          if (c < 128) {
            bytes.push(c);
          } else {
            var b = unicodeMap[s.charAt(i)];
            if (typeof b == 'number') {
              if ( (b & 0xff) == b) {
                // 1byte
                bytes.push(b);
              } else {
                // 2bytes
                bytes.push(b >>> 8);
                bytes.push(b & 0xff);
              }
            } else {
              bytes.push(unknownChar);
            }
          }
        }
        return bytes;
      };
    };

    //---------------------------------------------------------------------
    // QRMode
    //---------------------------------------------------------------------

    var QRMode = {
      MODE_NUMBER :    1 << 0,
      MODE_ALPHA_NUM : 1 << 1,
      MODE_8BIT_BYTE : 1 << 2,
      MODE_KANJI :     1 << 3
    };

    //---------------------------------------------------------------------
    // QRErrorCorrectionLevel
    //---------------------------------------------------------------------

    var QRErrorCorrectionLevel = {
      L : 1,
      M : 0,
      Q : 3,
      H : 2
    };

    //---------------------------------------------------------------------
    // QRMaskPattern
    //---------------------------------------------------------------------

    var QRMaskPattern = {
      PATTERN000 : 0,
      PATTERN001 : 1,
      PATTERN010 : 2,
      PATTERN011 : 3,
      PATTERN100 : 4,
      PATTERN101 : 5,
      PATTERN110 : 6,
      PATTERN111 : 7
    };

    //---------------------------------------------------------------------
    // QRUtil
    //---------------------------------------------------------------------

    var QRUtil = function() {

      var PATTERN_POSITION_TABLE = [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
      ];
      var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
      var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
      var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

      var _this = {};

      var getBCHDigit = function(data) {
        var digit = 0;
        while (data != 0) {
          digit += 1;
          data >>>= 1;
        }
        return digit;
      };

      _this.getBCHTypeInfo = function(data) {
        var d = data << 10;
        while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
          d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
        }
        return ( (data << 10) | d) ^ G15_MASK;
      };

      _this.getBCHTypeNumber = function(data) {
        var d = data << 12;
        while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
          d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
        }
        return (data << 12) | d;
      };

      _this.getPatternPosition = function(typeNumber) {
        return PATTERN_POSITION_TABLE[typeNumber - 1];
      };

      _this.getMaskFunction = function(maskPattern) {

        switch (maskPattern) {

        case QRMaskPattern.PATTERN000 :
          return function(i, j) { return (i + j) % 2 == 0; };
        case QRMaskPattern.PATTERN001 :
          return function(i, j) { return i % 2 == 0; };
        case QRMaskPattern.PATTERN010 :
          return function(i, j) { return j % 3 == 0; };
        case QRMaskPattern.PATTERN011 :
          return function(i, j) { return (i + j) % 3 == 0; };
        case QRMaskPattern.PATTERN100 :
          return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
        case QRMaskPattern.PATTERN101 :
          return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
        case QRMaskPattern.PATTERN110 :
          return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
        case QRMaskPattern.PATTERN111 :
          return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

        default :
          throw 'bad maskPattern:' + maskPattern;
        }
      };

      _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
        var a = qrPolynomial([1], 0);
        for (var i = 0; i < errorCorrectLength; i += 1) {
          a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
        }
        return a;
      };

      _this.getLengthInBits = function(mode, type) {

        if (1 <= type && type < 10) {

          // 1 - 9

          switch(mode) {
          case QRMode.MODE_NUMBER    : return 10;
          case QRMode.MODE_ALPHA_NUM : return 9;
          case QRMode.MODE_8BIT_BYTE : return 8;
          case QRMode.MODE_KANJI     : return 8;
          default :
            throw 'mode:' + mode;
          }

        } else if (type < 27) {

          // 10 - 26

          switch(mode) {
          case QRMode.MODE_NUMBER    : return 12;
          case QRMode.MODE_ALPHA_NUM : return 11;
          case QRMode.MODE_8BIT_BYTE : return 16;
          case QRMode.MODE_KANJI     : return 10;
          default :
            throw 'mode:' + mode;
          }

        } else if (type < 41) {

          // 27 - 40

          switch(mode) {
          case QRMode.MODE_NUMBER    : return 14;
          case QRMode.MODE_ALPHA_NUM : return 13;
          case QRMode.MODE_8BIT_BYTE : return 16;
          case QRMode.MODE_KANJI     : return 12;
          default :
            throw 'mode:' + mode;
          }

        } else {
          throw 'type:' + type;
        }
      };

      _this.getLostPoint = function(qrcode) {

        var moduleCount = qrcode.getModuleCount();

        var lostPoint = 0;

        // LEVEL1

        for (var row = 0; row < moduleCount; row += 1) {
          for (var col = 0; col < moduleCount; col += 1) {

            var sameCount = 0;
            var dark = qrcode.isDark(row, col);

            for (var r = -1; r <= 1; r += 1) {

              if (row + r < 0 || moduleCount <= row + r) {
                continue;
              }

              for (var c = -1; c <= 1; c += 1) {

                if (col + c < 0 || moduleCount <= col + c) {
                  continue;
                }

                if (r == 0 && c == 0) {
                  continue;
                }

                if (dark == qrcode.isDark(row + r, col + c) ) {
                  sameCount += 1;
                }
              }
            }

            if (sameCount > 5) {
              lostPoint += (3 + sameCount - 5);
            }
          }
        };

        // LEVEL2

        for (var row = 0; row < moduleCount - 1; row += 1) {
          for (var col = 0; col < moduleCount - 1; col += 1) {
            var count = 0;
            if (qrcode.isDark(row, col) ) count += 1;
            if (qrcode.isDark(row + 1, col) ) count += 1;
            if (qrcode.isDark(row, col + 1) ) count += 1;
            if (qrcode.isDark(row + 1, col + 1) ) count += 1;
            if (count == 0 || count == 4) {
              lostPoint += 3;
            }
          }
        }

        // LEVEL3

        for (var row = 0; row < moduleCount; row += 1) {
          for (var col = 0; col < moduleCount - 6; col += 1) {
            if (qrcode.isDark(row, col)
                && !qrcode.isDark(row, col + 1)
                &&  qrcode.isDark(row, col + 2)
                &&  qrcode.isDark(row, col + 3)
                &&  qrcode.isDark(row, col + 4)
                && !qrcode.isDark(row, col + 5)
                &&  qrcode.isDark(row, col + 6) ) {
              lostPoint += 40;
            }
          }
        }

        for (var col = 0; col < moduleCount; col += 1) {
          for (var row = 0; row < moduleCount - 6; row += 1) {
            if (qrcode.isDark(row, col)
                && !qrcode.isDark(row + 1, col)
                &&  qrcode.isDark(row + 2, col)
                &&  qrcode.isDark(row + 3, col)
                &&  qrcode.isDark(row + 4, col)
                && !qrcode.isDark(row + 5, col)
                &&  qrcode.isDark(row + 6, col) ) {
              lostPoint += 40;
            }
          }
        }

        // LEVEL4

        var darkCount = 0;

        for (var col = 0; col < moduleCount; col += 1) {
          for (var row = 0; row < moduleCount; row += 1) {
            if (qrcode.isDark(row, col) ) {
              darkCount += 1;
            }
          }
        }

        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;

        return lostPoint;
      };

      return _this;
    }();

    //---------------------------------------------------------------------
    // QRMath
    //---------------------------------------------------------------------

    var QRMath = function() {

      var EXP_TABLE = new Array(256);
      var LOG_TABLE = new Array(256);

      // initialize tables
      for (var i = 0; i < 8; i += 1) {
        EXP_TABLE[i] = 1 << i;
      }
      for (var i = 8; i < 256; i += 1) {
        EXP_TABLE[i] = EXP_TABLE[i - 4]
          ^ EXP_TABLE[i - 5]
          ^ EXP_TABLE[i - 6]
          ^ EXP_TABLE[i - 8];
      }
      for (var i = 0; i < 255; i += 1) {
        LOG_TABLE[EXP_TABLE[i] ] = i;
      }

      var _this = {};

      _this.glog = function(n) {

        if (n < 1) {
          throw 'glog(' + n + ')';
        }

        return LOG_TABLE[n];
      };

      _this.gexp = function(n) {

        while (n < 0) {
          n += 255;
        }

        while (n >= 256) {
          n -= 255;
        }

        return EXP_TABLE[n];
      };

      return _this;
    }();

    //---------------------------------------------------------------------
    // qrPolynomial
    //---------------------------------------------------------------------

    function qrPolynomial(num, shift) {

      if (typeof num.length == 'undefined') {
        throw num.length + '/' + shift;
      }

      var _num = function() {
        var offset = 0;
        while (offset < num.length && num[offset] == 0) {
          offset += 1;
        }
        var _num = new Array(num.length - offset + shift);
        for (var i = 0; i < num.length - offset; i += 1) {
          _num[i] = num[i + offset];
        }
        return _num;
      }();

      var _this = {};

      _this.getAt = function(index) {
        return _num[index];
      };

      _this.getLength = function() {
        return _num.length;
      };

      _this.multiply = function(e) {

        var num = new Array(_this.getLength() + e.getLength() - 1);

        for (var i = 0; i < _this.getLength(); i += 1) {
          for (var j = 0; j < e.getLength(); j += 1) {
            num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
          }
        }

        return qrPolynomial(num, 0);
      };

      _this.mod = function(e) {

        if (_this.getLength() - e.getLength() < 0) {
          return _this;
        }

        var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

        var num = new Array(_this.getLength() );
        for (var i = 0; i < _this.getLength(); i += 1) {
          num[i] = _this.getAt(i);
        }

        for (var i = 0; i < e.getLength(); i += 1) {
          num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
        }

        // recursive call
        return qrPolynomial(num, 0).mod(e);
      };

      return _this;
    };

    //---------------------------------------------------------------------
    // QRRSBlock
    //---------------------------------------------------------------------

    var QRRSBlock = function() {

      var RS_BLOCK_TABLE = [

        // L
        // M
        // Q
        // H

        // 1
        [1, 26, 19],
        [1, 26, 16],
        [1, 26, 13],
        [1, 26, 9],

        // 2
        [1, 44, 34],
        [1, 44, 28],
        [1, 44, 22],
        [1, 44, 16],

        // 3
        [1, 70, 55],
        [1, 70, 44],
        [2, 35, 17],
        [2, 35, 13],

        // 4
        [1, 100, 80],
        [2, 50, 32],
        [2, 50, 24],
        [4, 25, 9],

        // 5
        [1, 134, 108],
        [2, 67, 43],
        [2, 33, 15, 2, 34, 16],
        [2, 33, 11, 2, 34, 12],

        // 6
        [2, 86, 68],
        [4, 43, 27],
        [4, 43, 19],
        [4, 43, 15],

        // 7
        [2, 98, 78],
        [4, 49, 31],
        [2, 32, 14, 4, 33, 15],
        [4, 39, 13, 1, 40, 14],

        // 8
        [2, 121, 97],
        [2, 60, 38, 2, 61, 39],
        [4, 40, 18, 2, 41, 19],
        [4, 40, 14, 2, 41, 15],

        // 9
        [2, 146, 116],
        [3, 58, 36, 2, 59, 37],
        [4, 36, 16, 4, 37, 17],
        [4, 36, 12, 4, 37, 13],

        // 10
        [2, 86, 68, 2, 87, 69],
        [4, 69, 43, 1, 70, 44],
        [6, 43, 19, 2, 44, 20],
        [6, 43, 15, 2, 44, 16],

        // 11
        [4, 101, 81],
        [1, 80, 50, 4, 81, 51],
        [4, 50, 22, 4, 51, 23],
        [3, 36, 12, 8, 37, 13],

        // 12
        [2, 116, 92, 2, 117, 93],
        [6, 58, 36, 2, 59, 37],
        [4, 46, 20, 6, 47, 21],
        [7, 42, 14, 4, 43, 15],

        // 13
        [4, 133, 107],
        [8, 59, 37, 1, 60, 38],
        [8, 44, 20, 4, 45, 21],
        [12, 33, 11, 4, 34, 12],

        // 14
        [3, 145, 115, 1, 146, 116],
        [4, 64, 40, 5, 65, 41],
        [11, 36, 16, 5, 37, 17],
        [11, 36, 12, 5, 37, 13],

        // 15
        [5, 109, 87, 1, 110, 88],
        [5, 65, 41, 5, 66, 42],
        [5, 54, 24, 7, 55, 25],
        [11, 36, 12, 7, 37, 13],

        // 16
        [5, 122, 98, 1, 123, 99],
        [7, 73, 45, 3, 74, 46],
        [15, 43, 19, 2, 44, 20],
        [3, 45, 15, 13, 46, 16],

        // 17
        [1, 135, 107, 5, 136, 108],
        [10, 74, 46, 1, 75, 47],
        [1, 50, 22, 15, 51, 23],
        [2, 42, 14, 17, 43, 15],

        // 18
        [5, 150, 120, 1, 151, 121],
        [9, 69, 43, 4, 70, 44],
        [17, 50, 22, 1, 51, 23],
        [2, 42, 14, 19, 43, 15],

        // 19
        [3, 141, 113, 4, 142, 114],
        [3, 70, 44, 11, 71, 45],
        [17, 47, 21, 4, 48, 22],
        [9, 39, 13, 16, 40, 14],

        // 20
        [3, 135, 107, 5, 136, 108],
        [3, 67, 41, 13, 68, 42],
        [15, 54, 24, 5, 55, 25],
        [15, 43, 15, 10, 44, 16],

        // 21
        [4, 144, 116, 4, 145, 117],
        [17, 68, 42],
        [17, 50, 22, 6, 51, 23],
        [19, 46, 16, 6, 47, 17],

        // 22
        [2, 139, 111, 7, 140, 112],
        [17, 74, 46],
        [7, 54, 24, 16, 55, 25],
        [34, 37, 13],

        // 23
        [4, 151, 121, 5, 152, 122],
        [4, 75, 47, 14, 76, 48],
        [11, 54, 24, 14, 55, 25],
        [16, 45, 15, 14, 46, 16],

        // 24
        [6, 147, 117, 4, 148, 118],
        [6, 73, 45, 14, 74, 46],
        [11, 54, 24, 16, 55, 25],
        [30, 46, 16, 2, 47, 17],

        // 25
        [8, 132, 106, 4, 133, 107],
        [8, 75, 47, 13, 76, 48],
        [7, 54, 24, 22, 55, 25],
        [22, 45, 15, 13, 46, 16],

        // 26
        [10, 142, 114, 2, 143, 115],
        [19, 74, 46, 4, 75, 47],
        [28, 50, 22, 6, 51, 23],
        [33, 46, 16, 4, 47, 17],

        // 27
        [8, 152, 122, 4, 153, 123],
        [22, 73, 45, 3, 74, 46],
        [8, 53, 23, 26, 54, 24],
        [12, 45, 15, 28, 46, 16],

        // 28
        [3, 147, 117, 10, 148, 118],
        [3, 73, 45, 23, 74, 46],
        [4, 54, 24, 31, 55, 25],
        [11, 45, 15, 31, 46, 16],

        // 29
        [7, 146, 116, 7, 147, 117],
        [21, 73, 45, 7, 74, 46],
        [1, 53, 23, 37, 54, 24],
        [19, 45, 15, 26, 46, 16],

        // 30
        [5, 145, 115, 10, 146, 116],
        [19, 75, 47, 10, 76, 48],
        [15, 54, 24, 25, 55, 25],
        [23, 45, 15, 25, 46, 16],

        // 31
        [13, 145, 115, 3, 146, 116],
        [2, 74, 46, 29, 75, 47],
        [42, 54, 24, 1, 55, 25],
        [23, 45, 15, 28, 46, 16],

        // 32
        [17, 145, 115],
        [10, 74, 46, 23, 75, 47],
        [10, 54, 24, 35, 55, 25],
        [19, 45, 15, 35, 46, 16],

        // 33
        [17, 145, 115, 1, 146, 116],
        [14, 74, 46, 21, 75, 47],
        [29, 54, 24, 19, 55, 25],
        [11, 45, 15, 46, 46, 16],

        // 34
        [13, 145, 115, 6, 146, 116],
        [14, 74, 46, 23, 75, 47],
        [44, 54, 24, 7, 55, 25],
        [59, 46, 16, 1, 47, 17],

        // 35
        [12, 151, 121, 7, 152, 122],
        [12, 75, 47, 26, 76, 48],
        [39, 54, 24, 14, 55, 25],
        [22, 45, 15, 41, 46, 16],

        // 36
        [6, 151, 121, 14, 152, 122],
        [6, 75, 47, 34, 76, 48],
        [46, 54, 24, 10, 55, 25],
        [2, 45, 15, 64, 46, 16],

        // 37
        [17, 152, 122, 4, 153, 123],
        [29, 74, 46, 14, 75, 47],
        [49, 54, 24, 10, 55, 25],
        [24, 45, 15, 46, 46, 16],

        // 38
        [4, 152, 122, 18, 153, 123],
        [13, 74, 46, 32, 75, 47],
        [48, 54, 24, 14, 55, 25],
        [42, 45, 15, 32, 46, 16],

        // 39
        [20, 147, 117, 4, 148, 118],
        [40, 75, 47, 7, 76, 48],
        [43, 54, 24, 22, 55, 25],
        [10, 45, 15, 67, 46, 16],

        // 40
        [19, 148, 118, 6, 149, 119],
        [18, 75, 47, 31, 76, 48],
        [34, 54, 24, 34, 55, 25],
        [20, 45, 15, 61, 46, 16]
      ];

      var qrRSBlock = function(totalCount, dataCount) {
        var _this = {};
        _this.totalCount = totalCount;
        _this.dataCount = dataCount;
        return _this;
      };

      var _this = {};

      var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

        switch(errorCorrectionLevel) {
        case QRErrorCorrectionLevel.L :
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
        case QRErrorCorrectionLevel.M :
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
        case QRErrorCorrectionLevel.Q :
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
        case QRErrorCorrectionLevel.H :
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
        default :
          return undefined;
        }
      };

      _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

        var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

        if (typeof rsBlock == 'undefined') {
          throw 'bad rs block @ typeNumber:' + typeNumber +
              '/errorCorrectionLevel:' + errorCorrectionLevel;
        }

        var length = rsBlock.length / 3;

        var list = [];

        for (var i = 0; i < length; i += 1) {

          var count = rsBlock[i * 3 + 0];
          var totalCount = rsBlock[i * 3 + 1];
          var dataCount = rsBlock[i * 3 + 2];

          for (var j = 0; j < count; j += 1) {
            list.push(qrRSBlock(totalCount, dataCount) );
          }
        }

        return list;
      };

      return _this;
    }();

    //---------------------------------------------------------------------
    // qrBitBuffer
    //---------------------------------------------------------------------

    var qrBitBuffer = function() {

      var _buffer = [];
      var _length = 0;

      var _this = {};

      _this.getBuffer = function() {
        return _buffer;
      };

      _this.getAt = function(index) {
        var bufIndex = Math.floor(index / 8);
        return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
      };

      _this.put = function(num, length) {
        for (var i = 0; i < length; i += 1) {
          _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
        }
      };

      _this.getLengthInBits = function() {
        return _length;
      };

      _this.putBit = function(bit) {

        var bufIndex = Math.floor(_length / 8);
        if (_buffer.length <= bufIndex) {
          _buffer.push(0);
        }

        if (bit) {
          _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
        }

        _length += 1;
      };

      return _this;
    };

    //---------------------------------------------------------------------
    // qrNumber
    //---------------------------------------------------------------------

    var qrNumber = function(data) {

      var _mode = QRMode.MODE_NUMBER;
      var _data = data;

      var _this = {};

      _this.getMode = function() {
        return _mode;
      };

      _this.getLength = function(buffer) {
        return _data.length;
      };

      _this.write = function(buffer) {

        var data = _data;

        var i = 0;

        while (i + 2 < data.length) {
          buffer.put(strToNum(data.substring(i, i + 3) ), 10);
          i += 3;
        }

        if (i < data.length) {
          if (data.length - i == 1) {
            buffer.put(strToNum(data.substring(i, i + 1) ), 4);
          } else if (data.length - i == 2) {
            buffer.put(strToNum(data.substring(i, i + 2) ), 7);
          }
        }
      };

      var strToNum = function(s) {
        var num = 0;
        for (var i = 0; i < s.length; i += 1) {
          num = num * 10 + chatToNum(s.charAt(i) );
        }
        return num;
      };

      var chatToNum = function(c) {
        if ('0' <= c && c <= '9') {
          return c.charCodeAt(0) - '0'.charCodeAt(0);
        }
        throw 'illegal char :' + c;
      };

      return _this;
    };

    //---------------------------------------------------------------------
    // qrAlphaNum
    //---------------------------------------------------------------------

    var qrAlphaNum = function(data) {

      var _mode = QRMode.MODE_ALPHA_NUM;
      var _data = data;

      var _this = {};

      _this.getMode = function() {
        return _mode;
      };

      _this.getLength = function(buffer) {
        return _data.length;
      };

      _this.write = function(buffer) {

        var s = _data;

        var i = 0;

        while (i + 1 < s.length) {
          buffer.put(
            getCode(s.charAt(i) ) * 45 +
            getCode(s.charAt(i + 1) ), 11);
          i += 2;
        }

        if (i < s.length) {
          buffer.put(getCode(s.charAt(i) ), 6);
        }
      };

      var getCode = function(c) {

        if ('0' <= c && c <= '9') {
          return c.charCodeAt(0) - '0'.charCodeAt(0);
        } else if ('A' <= c && c <= 'Z') {
          return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
        } else {
          switch (c) {
          case ' ' : return 36;
          case '$' : return 37;
          case '%' : return 38;
          case '*' : return 39;
          case '+' : return 40;
          case '-' : return 41;
          case '.' : return 42;
          case '/' : return 43;
          case ':' : return 44;
          default :
            throw 'illegal char :' + c;
          }
        }
      };

      return _this;
    };

    //---------------------------------------------------------------------
    // qr8BitByte
    //---------------------------------------------------------------------

    var qr8BitByte = function(data) {

      var _mode = QRMode.MODE_8BIT_BYTE;
      var _data = data;
      var _bytes = qrcode.stringToBytes(data);

      var _this = {};

      _this.getMode = function() {
        return _mode;
      };

      _this.getLength = function(buffer) {
        return _bytes.length;
      };

      _this.write = function(buffer) {
        for (var i = 0; i < _bytes.length; i += 1) {
          buffer.put(_bytes[i], 8);
        }
      };

      return _this;
    };

    //---------------------------------------------------------------------
    // qrKanji
    //---------------------------------------------------------------------

    var qrKanji = function(data) {

      var _mode = QRMode.MODE_KANJI;
      var _data = data;

      var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
      if (!stringToBytes) {
        throw 'sjis not supported.';
      }
      !function(c, code) {
        // self test for sjis support.
        var test = stringToBytes(c);
        if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
          throw 'sjis not supported.';
        }
      }('\u53cb', 0x9746);

      var _bytes = stringToBytes(data);

      var _this = {};

      _this.getMode = function() {
        return _mode;
      };

      _this.getLength = function(buffer) {
        return ~~(_bytes.length / 2);
      };

      _this.write = function(buffer) {

        var data = _bytes;

        var i = 0;

        while (i + 1 < data.length) {

          var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

          if (0x8140 <= c && c <= 0x9FFC) {
            c -= 0x8140;
          } else if (0xE040 <= c && c <= 0xEBBF) {
            c -= 0xC140;
          } else {
            throw 'illegal char at ' + (i + 1) + '/' + c;
          }

          c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

          buffer.put(c, 13);

          i += 2;
        }

        if (i < data.length) {
          throw 'illegal char at ' + (i + 1);
        }
      };

      return _this;
    };

    //=====================================================================
    // GIF Support etc.
    //

    //---------------------------------------------------------------------
    // byteArrayOutputStream
    //---------------------------------------------------------------------

    var byteArrayOutputStream = function() {

      var _bytes = [];

      var _this = {};

      _this.writeByte = function(b) {
        _bytes.push(b & 0xff);
      };

      _this.writeShort = function(i) {
        _this.writeByte(i);
        _this.writeByte(i >>> 8);
      };

      _this.writeBytes = function(b, off, len) {
        off = off || 0;
        len = len || b.length;
        for (var i = 0; i < len; i += 1) {
          _this.writeByte(b[i + off]);
        }
      };

      _this.writeString = function(s) {
        for (var i = 0; i < s.length; i += 1) {
          _this.writeByte(s.charCodeAt(i) );
        }
      };

      _this.toByteArray = function() {
        return _bytes;
      };

      _this.toString = function() {
        var s = '';
        s += '[';
        for (var i = 0; i < _bytes.length; i += 1) {
          if (i > 0) {
            s += ',';
          }
          s += _bytes[i];
        }
        s += ']';
        return s;
      };

      return _this;
    };

    //---------------------------------------------------------------------
    // base64EncodeOutputStream
    //---------------------------------------------------------------------

    var base64EncodeOutputStream = function() {

      var _buffer = 0;
      var _buflen = 0;
      var _length = 0;
      var _base64 = '';

      var _this = {};

      var writeEncoded = function(b) {
        _base64 += String.fromCharCode(encode(b & 0x3f) );
      };

      var encode = function(n) {
        if (n < 0) {
          // error.
        } else if (n < 26) {
          return 0x41 + n;
        } else if (n < 52) {
          return 0x61 + (n - 26);
        } else if (n < 62) {
          return 0x30 + (n - 52);
        } else if (n == 62) {
          return 0x2b;
        } else if (n == 63) {
          return 0x2f;
        }
        throw 'n:' + n;
      };

      _this.writeByte = function(n) {

        _buffer = (_buffer << 8) | (n & 0xff);
        _buflen += 8;
        _length += 1;

        while (_buflen >= 6) {
          writeEncoded(_buffer >>> (_buflen - 6) );
          _buflen -= 6;
        }
      };

      _this.flush = function() {

        if (_buflen > 0) {
          writeEncoded(_buffer << (6 - _buflen) );
          _buffer = 0;
          _buflen = 0;
        }

        if (_length % 3 != 0) {
          // padding
          var padlen = 3 - _length % 3;
          for (var i = 0; i < padlen; i += 1) {
            _base64 += '=';
          }
        }
      };

      _this.toString = function() {
        return _base64;
      };

      return _this;
    };

    //---------------------------------------------------------------------
    // base64DecodeInputStream
    //---------------------------------------------------------------------

    var base64DecodeInputStream = function(str) {

      var _str = str;
      var _pos = 0;
      var _buffer = 0;
      var _buflen = 0;

      var _this = {};

      _this.read = function() {

        while (_buflen < 8) {

          if (_pos >= _str.length) {
            if (_buflen == 0) {
              return -1;
            }
            throw 'unexpected end of file./' + _buflen;
          }

          var c = _str.charAt(_pos);
          _pos += 1;

          if (c == '=') {
            _buflen = 0;
            return -1;
          } else if (c.match(/^\s$/) ) {
            // ignore if whitespace.
            continue;
          }

          _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
          _buflen += 6;
        }

        var n = (_buffer >>> (_buflen - 8) ) & 0xff;
        _buflen -= 8;
        return n;
      };

      var decode = function(c) {
        if (0x41 <= c && c <= 0x5a) {
          return c - 0x41;
        } else if (0x61 <= c && c <= 0x7a) {
          return c - 0x61 + 26;
        } else if (0x30 <= c && c <= 0x39) {
          return c - 0x30 + 52;
        } else if (c == 0x2b) {
          return 62;
        } else if (c == 0x2f) {
          return 63;
        } else {
          throw 'c:' + c;
        }
      };

      return _this;
    };

    //---------------------------------------------------------------------
    // gifImage (B/W)
    //---------------------------------------------------------------------

    var gifImage = function(width, height) {

      var _width = width;
      var _height = height;
      var _data = new Array(width * height);

      var _this = {};

      _this.setPixel = function(x, y, pixel) {
        _data[y * _width + x] = pixel;
      };

      _this.write = function(out) {

        //---------------------------------
        // GIF Signature

        out.writeString('GIF87a');

        //---------------------------------
        // Screen Descriptor

        out.writeShort(_width);
        out.writeShort(_height);

        out.writeByte(0x80); // 2bit
        out.writeByte(0);
        out.writeByte(0);

        //---------------------------------
        // Global Color Map

        // black
        out.writeByte(0x00);
        out.writeByte(0x00);
        out.writeByte(0x00);

        // white
        out.writeByte(0xff);
        out.writeByte(0xff);
        out.writeByte(0xff);

        //---------------------------------
        // Image Descriptor

        out.writeString(',');
        out.writeShort(0);
        out.writeShort(0);
        out.writeShort(_width);
        out.writeShort(_height);
        out.writeByte(0);

        //---------------------------------
        // Local Color Map

        //---------------------------------
        // Raster Data

        var lzwMinCodeSize = 2;
        var raster = getLZWRaster(lzwMinCodeSize);

        out.writeByte(lzwMinCodeSize);

        var offset = 0;

        while (raster.length - offset > 255) {
          out.writeByte(255);
          out.writeBytes(raster, offset, 255);
          offset += 255;
        }

        out.writeByte(raster.length - offset);
        out.writeBytes(raster, offset, raster.length - offset);
        out.writeByte(0x00);

        //---------------------------------
        // GIF Terminator
        out.writeString(';');
      };

      var bitOutputStream = function(out) {

        var _out = out;
        var _bitLength = 0;
        var _bitBuffer = 0;

        var _this = {};

        _this.write = function(data, length) {

          if ( (data >>> length) != 0) {
            throw 'length over';
          }

          while (_bitLength + length >= 8) {
            _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
            length -= (8 - _bitLength);
            data >>>= (8 - _bitLength);
            _bitBuffer = 0;
            _bitLength = 0;
          }

          _bitBuffer = (data << _bitLength) | _bitBuffer;
          _bitLength = _bitLength + length;
        };

        _this.flush = function() {
          if (_bitLength > 0) {
            _out.writeByte(_bitBuffer);
          }
        };

        return _this;
      };

      var getLZWRaster = function(lzwMinCodeSize) {

        var clearCode = 1 << lzwMinCodeSize;
        var endCode = (1 << lzwMinCodeSize) + 1;
        var bitLength = lzwMinCodeSize + 1;

        // Setup LZWTable
        var table = lzwTable();

        for (var i = 0; i < clearCode; i += 1) {
          table.add(String.fromCharCode(i) );
        }
        table.add(String.fromCharCode(clearCode) );
        table.add(String.fromCharCode(endCode) );

        var byteOut = byteArrayOutputStream();
        var bitOut = bitOutputStream(byteOut);

        // clear code
        bitOut.write(clearCode, bitLength);

        var dataIndex = 0;

        var s = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        while (dataIndex < _data.length) {

          var c = String.fromCharCode(_data[dataIndex]);
          dataIndex += 1;

          if (table.contains(s + c) ) {

            s = s + c;

          } else {

            bitOut.write(table.indexOf(s), bitLength);

            if (table.size() < 0xfff) {

              if (table.size() == (1 << bitLength) ) {
                bitLength += 1;
              }

              table.add(s + c);
            }

            s = c;
          }
        }

        bitOut.write(table.indexOf(s), bitLength);

        // end code
        bitOut.write(endCode, bitLength);

        bitOut.flush();

        return byteOut.toByteArray();
      };

      var lzwTable = function() {

        var _map = {};
        var _size = 0;

        var _this = {};

        _this.add = function(key) {
          if (_this.contains(key) ) {
            throw 'dup key:' + key;
          }
          _map[key] = _size;
          _size += 1;
        };

        _this.size = function() {
          return _size;
        };

        _this.indexOf = function(key) {
          return _map[key];
        };

        _this.contains = function(key) {
          return typeof _map[key] != 'undefined';
        };

        return _this;
      };

      return _this;
    };

    var createDataURL = function(width, height, getPixel) {
      var gif = gifImage(width, height);
      for (var y = 0; y < height; y += 1) {
        for (var x = 0; x < width; x += 1) {
          gif.setPixel(x, y, getPixel(x, y) );
        }
      }

      var b = byteArrayOutputStream();
      gif.write(b);

      var base64 = base64EncodeOutputStream();
      var bytes = b.toByteArray();
      for (var i = 0; i < bytes.length; i += 1) {
        base64.writeByte(bytes[i]);
      }
      base64.flush();

      return 'data:image/gif;base64,' + base64;
    };

    //---------------------------------------------------------------------
    // returns qrcode function.

    return qrcode;
  }();

  // multibyte support
  !function() {

    qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
      // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
      function toUTF8Array(str) {
        var utf8 = [];
        for (var i=0; i < str.length; i++) {
          var charcode = str.charCodeAt(i);
          if (charcode < 0x80) utf8.push(charcode);
          else if (charcode < 0x800) {
            utf8.push(0xc0 | (charcode >> 6),
                0x80 | (charcode & 0x3f));
          }
          else if (charcode < 0xd800 || charcode >= 0xe000) {
            utf8.push(0xe0 | (charcode >> 12),
                0x80 | ((charcode>>6) & 0x3f),
                0x80 | (charcode & 0x3f));
          }
          // surrogate pair
          else {
            i++;
            // UTF-16 encodes 0x10000-0x10FFFF by
            // subtracting 0x10000 and splitting the
            // 20 bits of 0x0-0xFFFFF into two halves
            charcode = 0x10000 + (((charcode & 0x3ff)<<10)
              | (str.charCodeAt(i) & 0x3ff));
            utf8.push(0xf0 | (charcode >>18),
                0x80 | ((charcode>>12) & 0x3f),
                0x80 | ((charcode>>6) & 0x3f),
                0x80 | (charcode & 0x3f));
          }
        }
        return utf8;
      }
      return toUTF8Array(s);
    };

  }();

  (function (factory) {
    if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else if (typeof exports === 'object') {
        module.exports = factory();
    }
  }(function () {
      return qrcode;
  }));


  /* ---- 1. 기준 데이터 ---------------------------------------------------- */
  var BRAND = {
    'memberstourkorea.com': { ko: '멤버스 투어', sub: 'MEMBERS Tour', home: 'https://memberstourkorea.com/' },
    'mantomankorea.com': { ko: '맨투맨코리아', sub: 'MAN TO MAN', home: 'https://mantomankorea.com/' },
    'localhost': { ko: '멤버스 투어', sub: 'MEMBERS Tour', home: 'https://memberstourkorea.com/' },
    '127.0.0.1': { ko: '멤버스 투어', sub: 'MEMBERS Tour', home: 'https://memberstourkorea.com/' }
  };
  var DEST = [
    { c: 'sapa', ko: '사파·하노이', lat: 22.336, lon: 103.844, cur: 'VND' },
    { c: 'fukuoka', ko: '후쿠오카·규슈', lat: 33.59, lon: 130.4, cur: 'JPY' },
    { c: 'osaka', ko: '오사카·교토', lat: 34.69, lon: 135.5, cur: 'JPY' },
    { c: 'danang', ko: '다낭·호이안', lat: 16.05, lon: 108.2, cur: 'VND' },
    { c: 'bangkok', ko: '방콕·파타야', lat: 13.75, lon: 100.5, cur: 'THB' },
    { c: 'taipei', ko: '타이베이', lat: 25.03, lon: 121.56, cur: 'TWD' },
    { c: 'hongkong', ko: '홍콩·마카오', lat: 22.32, lon: 114.17, cur: 'HKD' },
    { c: 'haikou', ko: '하이커우', lat: 20.04, lon: 110.34, cur: 'CNY' },
    { c: 'guam', ko: '괌', lat: 13.44, lon: 144.79, cur: 'USD' },
    { c: 'hawaii', ko: '하와이', lat: 21.3, lon: -157.85, cur: 'USD' },
    { c: 'sydney', ko: '시드니', lat: -33.87, lon: 151.21, cur: 'AUD' },
    { c: 'paris', ko: '유럽(파리)', lat: 48.86, lon: 2.35, cur: 'EUR' },
    { c: 'other', ko: '그 밖의 지역', lat: null, lon: null, cur: 'USD' }
  ];
  var DEF_KIT = ['여권', '탑승권', '보조배터리', '상비약', '우산·겉옷', '현금 소액'];
  var EMERGENCY = '070-7547-5947';
  var TAXFREE = 'https://memberstourkorea.com/jewelry/';

  /* 데모 패스 — 사파 · 후쿠오카 */
  var DEMO = [
    {
      t: '충북 산악회 · 사파 4박5일', d: '', m: '07:30', x: 'sapa',
      a: '노이바이 국제공항 T2 1번 게이트 앞 (인솔자 깃발)',
      g: '이승우', p: '010-6321-5945', e: EMERGENCY, c: 'VND',
      s: ['07:30 인천공항 3층 출국장 집결 · 명단 확인',
        '09:10 OZ729 인천 → 하노이 (탑승 08:30)',
        '12:40 노이바이 공항 도착 → 전용 버스',
        '16:00 라오까이 방향 이동, 사파 호텔 체크인',
        '19:00 사파 마을 석식 · 자유시간'],
      k: ['여권·비자 확인서', '트레킹화', '방수 자켓', '상비약', '보조배터리'],
      n: '사파 12월 기온 5~15도. 아침·저녁 매우 추워요. 판시판 케이블카는 오전 일정입니다.'
    },
    {
      t: '행경20기 · 규슈 3박4일', d: '', m: '06:50', x: 'fukuoka',
      a: '인천공항 T1 3층 출국장 F 카운터 앞',
      g: '김민수', p: '010-2481-7739', e: EMERGENCY, c: 'JPY',
      s: ['06:50 인천공항 T1 집결 · 수하물 확인',
        '08:20 7C1302 인천 → 후쿠오카',
        '10:05 하카타 도착 → 전용 버스',
        '12:00 유후인 이동, 온천 호텔 체크인',
        '18:30 호텔 석식 · 온천'],
      k: ['여권', '엔화 소액권', '수건', '상비약', '우산'],
      n: '온천은 타투 있으신 분은 입장 제한이 있을 수 있어요. 유후인 기온 3~11도.'
    }
  ];

  /* ---- 2. 도우미 --------------------------------------------------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function host() { return location.hostname.replace(/^www\./, ''); }
  function brand() { return BRAND[host()] || BRAND['memberstourkorea.com']; }
  function daysLeft(iso) {
    if (!iso) return null;
    var p = String(iso).split('-');
    if (p.length < 3) return null;
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return Math.round((d - t) / 86400000);
  }
  function dLabel(n) {
    if (n == null) return '';
    if (n === 0) return 'D-DAY';
    return n > 0 ? 'D-' + n : 'D+' + Math.abs(n);
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function dateKo(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    if (p.length < 3) return iso;
    var w = ['일', '월', '화', '수', '목', '금', '토'][new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])).getDay()];
    return p[0] + '.' + p[1] + '.' + p[2] + ' (' + w + ')';
  }
  function b64e(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64d(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function encodePass(p) { return 'p1.' + b64e(JSON.stringify(p)); }
  function decodePass(raw) {
    if (!raw || raw.indexOf('p1.') !== 0) return null;
    try { var o = JSON.parse(b64d(raw.slice(3))); return (o && o.t) ? o : null; } catch (e) { return null; }
  }
  function passUrl(p) {
    return location.origin + location.pathname + '?keyring=' + encodePass(p);
  }
  function passId(p) {
    var s = encodePass(p), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) & 0x7fffffff;
    return h.toString(36).toUpperCase().slice(0, 6);
  }
  function dest(code) { for (var i = 0; i < DEST.length; i++) if (DEST[i].c === code) return DEST[i]; return null; }
  function store(k, v) { try { localStorage.setItem('mta_keyring_' + k, JSON.stringify(v)); } catch (e) {} }
  function stored(k, d) { try { var v = localStorage.getItem('mta_keyring_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function toast(msg) {
    var el = $('#kpToast');
    if (!el) {
      el = document.createElement('div'); el.id = 'kpToast';
      $('#kpassRoot').appendChild(el);
    }
    el.textContent = msg; el.className = 'kp-toast on';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.className = 'kp-toast'; }, 2400);
  }

  /* ---- 3. 스타일 --------------------------------------------------------- */
  var CSS = ''
    + '#kpassRoot{position:fixed;inset:0;z-index:2147482000;background:#F6FCFB;overflow-y:auto;-webkit-overflow-scrolling:touch;'
    + 'font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Malgun Gothic","Noto Sans KR",sans-serif;color:#0D2E2C;line-height:1.55}'
    + '#kpassRoot *{box-sizing:border-box}'
    + '#kpassRoot button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}'
    + '#kpassRoot a{color:inherit;text-decoration:none}'
    + '.kp-wrap{max-width:520px;margin:0 auto;padding:0 14px calc(96px + env(safe-area-inset-bottom))}'
    + '.kp-top{position:sticky;top:0;z-index:3;background:rgba(246,252,251,.94);backdrop-filter:blur(10px);border-bottom:1px solid #DDF0EC}'
    + '.kp-top .in{max-width:520px;margin:0 auto;height:56px;display:flex;align-items:center;gap:9px;padding:0 14px}'
    + '.kp-brand{display:flex;align-items:center;gap:8px;min-width:0}'
    + '.kp-brand b{font-size:14px;letter-spacing:-.02em;white-space:nowrap}'
    + '.kp-brand i{font-style:normal;font-size:9.5px;font-weight:800;letter-spacing:.08em;color:#62807D}'
    + '.kp-mark{width:30px;height:30px;border-radius:9px;background:linear-gradient(180deg,#12AFAB,#0B8F8C);color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px}'
    + '.kp-x{margin-left:auto;width:32px;height:32px;border-radius:50%;background:#fff;border:1px solid #CBEFEB;color:#0B8F8C;font-size:14px;font-weight:800}'
    + '.kp-chipbtn{margin-left:auto;height:30px;padding:0 12px;border-radius:999px;background:#E4F9F6;color:#06807D;font-size:11px;font-weight:800}'
    + '.kp-x + .kp-chipbtn,.kp-chipbtn + .kp-x{margin-left:8px}'
    + '.kp-hero{padding:18px 2px 4px}'
    + '.kp-hero .tag{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:800;color:#06807D;background:#E4F9F6;border-radius:999px;padding:4px 9px}'
    + '.kp-hero h1{margin:9px 0 4px;font-size:22px;line-height:1.28;letter-spacing:-.04em}'
    + '.kp-hero .sub{font-size:12px;color:#62807D;font-weight:700}'
    + '.kp-hero .sub b{color:#0B8F8C}'
    + '.kp-card{background:#fff;border:1px solid #DDF0EC;border-radius:18px;padding:14px;margin-top:11px;box-shadow:0 8px 22px rgba(10,90,88,.05)}'
    + '.kp-card h2{margin:0 0 9px;font-size:13.5px;letter-spacing:-.02em;display:flex;align-items:center;gap:7px}'
    + '.kp-card h2 em{margin-left:auto;font-style:normal;font-size:10.5px;font-weight:800;color:#06807D;background:#E4F9F6;border-radius:999px;padding:2px 8px}'
    + '.kp-time{display:flex;align-items:flex-start;gap:10px;padding:7px 0;border-top:1px dashed #E5F2EF;font-size:12.5px;line-height:1.45}'
    + '.kp-time:first-of-type{border-top:0}'
    + '.kp-time b{flex:0 0 46px;font-size:12.5px;font-variant-numeric:tabular-nums;color:#0B8F8C;font-weight:800}'
    + '.kp-meet{display:flex;align-items:center;gap:12px}'
    + '.kp-meet .t{font-size:26px;font-weight:800;letter-spacing:-.04em;color:#06807D;line-height:1}'
    + '.kp-meet .p{font-size:12.5px;color:#355552;font-weight:700;line-height:1.4;min-width:0}'
    + '.kp-btns{display:flex;gap:7px;margin-top:10px}'
    + '.kp-btn{flex:1;height:42px;border-radius:12px;background:#0FA3A0;color:#fff;font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px}'
    + '.kp-btn.line{background:#fff;border:1px solid #CBEFEB;color:#06807D}'
    + '.kp-btn.ghost{background:#E4F9F6;color:#06807D}'
    + '.kp-contact{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px dashed #E5F2EF}'
    + '.kp-contact:first-of-type{border-top:0}'
    + '.kp-contact .av{width:34px;height:34px;border-radius:50%;background:#E4F9F6;color:#06807D;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;flex:0 0 34px}'
    + '.kp-contact .n{flex:1;min-width:0;font-size:12.5px;font-weight:700}'
    + '.kp-contact .n small{display:block;font-size:10.5px;color:#62807D;font-weight:700}'
    + '.kp-contact .go{width:38px;height:34px;border-radius:10px;background:#E4F9F6;color:#06807D;font-size:14px;display:flex;align-items:center;justify-content:center}'
    + '.kp-fx{font-size:12px;color:#355552;background:#F1FAF8;border-radius:11px;padding:9px 11px;line-height:1.5}'
    + '.kp-fx b{color:#06807D}'
    + '.kp-chk{display:flex;align-items:center;gap:9px;padding:7px 0;border-top:1px dashed #E5F2EF;font-size:12.5px;cursor:pointer}'
    + '.kp-chk:first-of-type{border-top:0}'
    + '.kp-chk input{width:18px;height:18px;accent-color:#0FA3A0;flex:none}'
    + '.kp-chk.done span{color:#62807D;text-decoration:line-through}'
    + '.kp-gold{display:flex;align-items:center;gap:11px;background:linear-gradient(135deg,#FFF7E3,#FFFDF7);border:1px solid #F3E2B8;border-radius:16px;padding:13px;margin-top:11px}'
    + '.kp-gold .coin{width:38px;height:38px;border-radius:50%;background:linear-gradient(180deg,#F7D071,#DFA32A);color:#5A3E00;display:flex;align-items:center;justify-content:center;font-size:17px;flex:0 0 38px}'
    + '.kp-gold .tx{flex:1;min-width:0}'
    + '.kp-gold b{font-size:13px;letter-spacing:-.02em;display:block}'
    + '.kp-gold small{font-size:11px;color:#8A6A1E;font-weight:700;display:block;margin-top:1px}'
    + '.kp-gold .arw{font-size:16px;color:#B98A16;font-weight:800}'
    + '.kp-note{font-size:11.5px;color:#62807D;line-height:1.55;margin-top:8px}'
    + '.kp-foot{margin-top:14px;text-align:center}'
    + '.kp-foot .code{font-size:10.5px;color:#8AA5A2;font-weight:800;letter-spacing:.06em}'
    + '.kp-foot .links{display:flex;gap:7px;justify-content:center;margin-top:9px;flex-wrap:wrap}'
    + '.kp-foot .links button{font-size:11.5px;font-weight:800;color:#06807D;background:#fff;border:1px solid #CBEFEB;border-radius:999px;padding:7px 12px}'
    + '.kp-toast{position:fixed;left:50%;transform:translate(-50%,14px);bottom:22px;background:#0D2E2C;color:#fff;font-size:12.5px;font-weight:700;padding:11px 16px;border-radius:12px;opacity:0;transition:.22s;pointer-events:none;z-index:2147482002;max-width:88vw;text-align:center}'
    + '.kp-toast.on{opacity:1;transform:translate(-50%,0)}'
    /* picker */
    + '.kp-pick{padding:6px 0 0}'
    + '.kp-pick h1{font-size:21px;letter-spacing:-.04em;margin:8px 0 4px}'
    + '.kp-pick p{font-size:12.5px;color:#62807D;margin:0 0 8px}'
    + '.kp-item{display:block;width:100%;text-align:left;background:#fff;border:1px solid #DDF0EC;border-radius:16px;padding:13px;margin-top:9px;box-shadow:0 6px 18px rgba(10,90,88,.05)}'
    + '.kp-item b{font-size:14px;letter-spacing:-.02em;display:block}'
    + '.kp-item small{font-size:11.5px;color:#62807D;font-weight:700;display:block;margin-top:2px}'
    + '.kp-link{display:block;text-align:center;font-size:12px;font-weight:800;color:#06807D;margin-top:14px}'
    /* admin */
    + '.kp-form label{display:block;font-size:10.5px;font-weight:800;color:#355552;margin:10px 0 3px}'
    + '.kp-form input,.kp-form select,.kp-form textarea{width:100%;border:1px solid #DDF0EC;border-radius:11px;padding:10px 11px;font-size:13px;'
    + 'font-family:inherit;background:#fff;color:#0D2E2C}'
    + '.kp-form textarea{min-height:78px;resize:vertical;line-height:1.5}'
    + '.kp-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
    + '.kp-qrbox{background:#fff;border:1px solid #DDF0EC;border-radius:16px;padding:14px;text-align:center;margin-top:11px}'
    + '.kp-qrbox canvas{width:100%;max-width:260px;height:auto;margin:0 auto;display:block}'
    + '.kp-url{font-size:11px;word-break:break-all;background:#F1FAF8;border-radius:10px;padding:9px;color:#355552;margin-top:9px;line-height:1.5}'
    + '.kp-warn{font-size:11px;color:#8A6A1E;background:#FFF7E3;border:1px solid #F3E2B8;border-radius:10px;padding:8px 10px;margin-top:8px;line-height:1.5}'
    + '.kp-saved .row{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px dashed #E5F2EF;font-size:12px}'
    + '.kp-saved .row:first-child{border-top:0}'
    + '.kp-saved .row b{flex:1;min-width:0;font-size:12px}'
    + '.kp-saved .row button{font-size:11px;font-weight:800;color:#06807D;background:#E4F9F6;border-radius:8px;padding:6px 9px}'
    + '.kp-saved .row button.del{color:#9A5B5B;background:#FBEDED}'
    /* desktop */
    + '@media(min-width:760px){.kp-hero h1{font-size:25px}.kp-wrap{padding-left:20px;padding-right:20px}}';

  /* 사이트의 전역 button/input 규칙에 지지 않도록 모든 규칙을 #kpassRoot 아래로 묶습니다 */
  function scopeFlat(css) {
    return css.split('}').map(function (rule) {
      var b = rule.indexOf('{');
      if (b < 0) return '';
      var sel = rule.slice(0, b).trim(), body = rule.slice(b + 1);
      if (!sel) return '';
      var sel2 = sel.split(',').map(function (x) {
        x = x.trim();
        if (!x) return x;
        return x.indexOf('#kpassRoot') === 0 ? x : '#kpassRoot ' + x;
      }).join(',');
      return sel2 + '{' + body + '}';
    }).join('');
  }
  function scopeCSS(css) {
    var parts = css.split('@media'), out = [scopeFlat(parts[0])], i, m;
    for (i = 1; i < parts.length; i++) {
      m = parts[i].match(/^\s*([^{]+)\{([\s\S]*)\}\s*$/);
      out.push(m ? '@media' + m[1] + '{' + scopeFlat(m[2]) + '}' : '');
    }
    return out.join('');
  }
  function injectCSS() {
    if ($('#kpassCss')) return;
    var st = document.createElement('style');
    st.id = 'kpassCss';
    st.textContent = scopeCSS(CSS);
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---- 4. 여는 길 -------------------------------------------------------- */
  function readRaw() {
    var q = location.search.replace(/^\?/, '').split('&'), i, kv;
    for (i = 0; i < q.length; i++) {
      kv = q[i].split('=');
      if (decodeURIComponent(kv[0]) === 'keyring') return kv[1] !== undefined ? decodeURIComponent(kv[1].replace(/\+/g, ' ')) : 'demo';
    }
    var h = location.hash.replace(/^#/, '');
    if (h.indexOf('keyring') === 0) {
      var p = h.split('=');
      return p.length > 1 ? decodeURIComponent(p.slice(1).join('=')) : 'demo';
    }
    return null;
  }

  var root = null;
  function mount(html) {
    injectCSS();
    if (!root) {
      root = document.createElement('div');
      root.id = 'kpassRoot';
      document.body.appendChild(root);
    }
    root.innerHTML = html;
    root.setAttribute('data-kind', html.indexOf('id="kf_t"') >= 0 ? 'admin' : (html.indexOf('kp-pick') >= 0 ? 'picker' : 'pass'));
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    root.scrollTop = 0;
  }
  function close() {
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    var q = location.search.replace(/^\?/, '').split('&').filter(function (x) { return x && x.indexOf('keyring=') !== 0; });
    var url = location.pathname + (q.length ? '?' + q.join('&') : '');
    if (location.hash) url = url; else url = url;
    try { history.replaceState(null, '', url); } catch (e) {}
  }

  function topBar(right) {
    var b = brand();
    return '<div class="kp-top"><div class="in">' +
      '<div class="kp-brand"><span class="kp-mark">🔑</span><span><b>' + esc(b.ko) + '</b><br><i>' + esc(b.sub) + '</i></span></div>' +
      (right || '') +
      '<button type="button" class="kp-x" data-kp="close" aria-label="닫기">✕</button></div></div>';
  }

  /* ---- 5. 패스 화면 ------------------------------------------------------ */
  function passHTML(p) {
    var left = daysLeft(p.d), dd = dest(p.x) || {}, kit = (p.k && p.k.length ? p.k : DEF_KIT);
    var chk = stored('chk', {});
    var ckKey = passId(p) + '|' + (p.d || '');
    var state = chk[ckKey] || {};
    var sched = (p.s && p.s.length) ? p.s : [];
    var lines = sched.map(function (line) {
      var m = String(line).match(/^\s*(\d{1,2}[:.]\d{2})\s*(.*)$/);
      return m
        ? '<div class="kp-time"><b>' + esc(m[1].replace('.', ':')) + '</b><span>' + esc(m[2]) + '</span></div>'
        : '<div class="kp-time"><b>·</b><span>' + esc(line) + '</span></div>';
    }).join('');
    var kitHTML = kit.map(function (it) {
      var on = !!state[it];
      return '<label class="kp-chk' + (on ? ' done' : '') + '"><input type="checkbox" data-kpkit="' + esc(it) + '"' + (on ? ' checked' : '') + '><span>' + esc(it) + '</span></label>';
    }).join('');
    var meetMap = 'https://map.naver.com/p/search/' + encodeURIComponent(p.a || '');
    var smsBody = encodeURIComponent('[ ' + (p.t || '') + ' ] 인솔자에게 문의합니다.');
    return topBar() +
      '<div class="kp-wrap">' +
      '<div class="kp-hero">' +
      '<span class="tag">🔑 스마트 키링 패스' + (left != null ? ' · ' + dLabel(left) : '') + '</span>' +
      '<h1>' + esc(p.t || '여행 키링 패스') + '</h1>' +
      '<div class="sub">' + esc(dateKo(p.d || todayISO())) + (dd.ko ? ' · ' + esc(dd.ko) : '') + '</div>' +
      '</div>' +

      '<div class="kp-card"><h2>🗓 오늘 일정 <em>' + sched.length + '개</em></h2>' +
      (lines || '<p class="kp-note">일정이 아직 등록되지 않았습니다. 인솔자에게 문의해 주세요.</p>') +
      (p.n ? '<p class="kp-note">' + esc(p.n) + '</p>' : '') +
      '</div>' +

      '<div class="kp-card"><h2>📍 집결</h2>' +
      '<div class="kp-meet"><div class="t">' + esc(p.m || '--:--') + '</div><div class="p">' + esc(p.a || '집결지 안내 예정') + '</div></div>' +
      '<div class="kp-btns">' +
      '<a class="kp-btn" href="' + esc(meetMap) + '" target="_blank" rel="noopener">🗺 지도 열기</a>' +
      '<button type="button" class="kp-btn line" data-kp="copy-place" data-v="' + esc(p.a || '') + '">주소 복사</button>' +
      '</div></div>' +

      '<div class="kp-card"><h2>📞 연락처</h2>' +
      '<div class="kp-contact"><span class="av">' + esc((p.g || '인').slice(0, 1)) + '</span>' +
      '<div class="n">' + esc(p.g || '인솔자') + '<small>인솔자 · 담당</small></div>' +
      '<a class="kp-contact go" href="tel:' + esc(String(p.p || '').replace(/[^+0-9]/g, '')) + '" aria-label="전화">📞</a>' +
      '<a class="kp-contact go" href="sms:' + esc(String(p.p || '').replace(/[^+0-9]/g, '')) + '?body=' + smsBody + '" aria-label="문자">💬</a></div>' +
      '<div class="kp-contact"><span class="av">☎</span>' +
      '<div class="n">멤버스 투어 24시간<small>비상 연락 · ' + esc(p.e || EMERGENCY) + '</small></div>' +
      '<a class="kp-contact go" href="tel:' + esc(String(p.e || EMERGENCY).replace(/[^+0-9]/g, '')) + '" aria-label="전화">📞</a></div>' +
      '</div>' +

      '<div class="kp-card"><h2>💱 오늘 환율 <em id="kpFxBadge">' + esc((p.c || dd.cur || 'USD')) + '</em></h2>' +
      '<div class="kp-fx" id="kpFx">환율을 불러오는 중…</div></div>' +

      '<div class="kp-card"><h2>🎒 준비물 체크 <em>' + kit.length + '개</em></h2>' + kitHTML + '</div>' +

      '<a class="kp-gold" href="' + TAXFREE + '" target="_blank" rel="noopener">' +
      '<span class="coin">₩</span><span class="tx"><b>멤버스 골드 · 외국인 Tax-Free</b>' +
      '<small>금 24K·18K·14K 매장 안내 · 출국장 환급</small></span><span class="arw">›</span></a>' +

      '<div class="kp-foot"><div class="code">PASS ' + passId(p) + (p.d ? ' · ' + esc(p.d) : '') + '</div>' +
      '<div class="links">' +
      '<button type="button" data-kp="copy-url">패스 링크 복사</button>' +
      '<button type="button" data-kp="qr">QR 보기</button>' +
      '<button type="button" data-kp="demo">다른 데모 보기</button>' +
      '</div>' +
      '<p class="kp-note">이 화면은 NFC 키링·QR 을 대면 바로 열립니다. 현장에서 인솔자가 링크를 다시 보내 줄 수 있어요.</p>' +
      '</div></div>';
  }

  function openPass(p) {
    mount(passHTML(p));
    root.setAttribute('data-pass', encodePass(p));
    loadFx(p);
    var right = '<button type="button" class="kp-chipbtn" data-kp="admin">인솔자</button>';
    var topIn = $('.kp-top .in', root);
    if (topIn) topIn.insertBefore(html2node(right), $('[data-kp="close"]', topIn));
  }
  function html2node(s) {
    var d = document.createElement('div'); d.innerHTML = s; return d.firstChild;
  }

  function loadFx(p) {
    var box = $('#kpFx');
    if (!box) return;
    var cur = p.c || (dest(p.x) || {}).cur || 'USD';
    var cached = stored('rates', null);
    var paint = function (per, at) {
      if (!per || !per.USD) return;
      var out = ['<b>1 USD</b> = ' + Math.round(per.USD).toLocaleString('ko-KR') + '원'];
      if (cur !== 'USD' && per[cur]) {
        var perN = (cur === 'JPY' || cur === 'VND') ? 100 : 1;
        out.push('<b>' + perN + ' ' + cur + '</b> = ' + (Math.round(per[cur] * perN * 100) / 100).toLocaleString('ko-KR') + '원');
      }
      var when = at ? new Date(at) : new Date();
      out.push('<span style="color:#8AA5A2;font-size:10.5px">' + (when.getMonth() + 1) + '/' + when.getDate() + ' ' +
        String(when.getHours()).padStart(2, '0') + ':' + String(when.getMinutes()).padStart(2, '0') + ' 기준 · 하나은행 고시</span>');
      box.innerHTML = out.join(' · ');
    };
    if (cached && cached.per && Date.now() - (cached.at || 0) < 6 * 3600 * 1000) paint(cached.per, cached.at);
    if (window.fetch) {
      fetch('https://genie-api.memberstourair.workers.dev/api/rates', { method: 'GET' })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d || !d.krw_per) return;
          store('rates', { per: d.krw_per, at: Date.now() });
          paint(d.krw_per, Date.now());
        })
        .catch(function () {
          if (!(cached && cached.per)) box.innerHTML = '<a href="https://www.google.com/search?q=' +
            encodeURIComponent('원 ' + cur + ' 환율') + '" target="_blank" rel="noopener" style="color:#06807D;font-weight:800">실시간 환율 보기</a>';
        });
    }
    var wxKey = (p.x || '') + ':' + todayISO();
    var d2 = dest(p.x);
    if (d2 && d2.lat) {
      fetch('https://api.open-meteo.com/v1/forecast?latitude=' + d2.lat + '&longitude=' + d2.lon +
        '&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1')
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var c = (j && j.current) || {}, dl = (j && j.daily) || {};
          if (c.temperature_2m == null) return;
          var badge = $('#kpFxBadge');
          if (!badge) return;
          var t = Math.round(c.temperature_2m);
          var mx = dl.temperature_2m_max ? Math.round(dl.temperature_2m_max[0]) : null;
          var mn = dl.temperature_2m_min ? Math.round(dl.temperature_2m_min[0]) : null;
          badge.textContent = cur + ' · ' + t + '°C' + (mx != null ? ' (' + mn + '~' + mx + ')' : '');
        }).catch(function () {});
    }
  }

  /* ---- 6. 데모 고르기 ---------------------------------------------------- */
  function pickerHTML() {
    var saved = stored('saved', []);
    var items = DEMO.map(function (p, i) {
      return '<button type="button" class="kp-item" data-kp="demo-open" data-i="' + i + '">' +
        '<b>' + esc(p.t) + '</b><small>' + esc(p.m) + ' 집결 · ' + esc(p.a) + '</small></button>';
    }).join('');
    var mine = saved.length ? '<div class="kp-card"><h2>📌 저장한 패스</h2>' + saved.map(function (s, i) {
      return '<div class="kp-saved"><div class="row"><b>' + esc(s.p.t || '패스') + '</b>' +
        '<button type="button" data-kp="saved-open" data-i="' + i + '">열기</button></div></div>';
    }).join('') + '</div>' : '';
    return topBar() + '<div class="kp-wrap"><div class="kp-pick">' +
      '<span class="tag">🔑 스마트 여행 키링 패스</span>' +
      '<h1>손님은 키링을 대면<br>바로 여기로 옵니다</h1>' +
      '<p>오늘 일정·집결·인솔자 연락처·환율·준비물·Tax-Free 까지 한 화면. 아래 데모로 바로 확인해 보세요.</p>' +
      items + mine +
      '<a class="kp-link" href="?keyring=admin" data-kp="admin">인솔자 모드 — 패스 만들기 · QR 내려받기 →</a>' +
      '<p class="kp-note" style="text-align:center">실제 손님 패스는 인솔자가 만든 링크를 NFC 칩이나 QR 로 찍으면 열립니다.</p>' +
      '</div></div>';
  }

  /* ---- 7. 생성기 --------------------------------------------------------- */
  var draft = null;
  function adminHTML() {
    var d = draft || stored('draft', null) || { t: '', d: todayISO(), m: '07:30', x: 'sapa', a: '', g: '', p: '', e: EMERGENCY, c: '', s: '', k: DEF_KIT.join(', '), n: '' };
    draft = d;
    var saved = stored('saved', []);
    var opt = DEST.map(function (x) { return '<option value="' + x.c + '"' + (d.x === x.c ? ' selected' : '') + '>' + esc(x.ko) + '</option>'; }).join('');
    return topBar('<button type="button" class="kp-chipbtn" data-kp="demo">데모</button>') +
      '<div class="kp-wrap">' +
      '<div class="kp-hero"><span class="tag">🔑 인솔자 모드</span><h1>여행 키링 패스 만들기</h1>' +
      '<div class="sub">입력하면 <b>전용 URL</b> 과 <b>QR PNG</b> 가 바로 나옵니다. NFC 칩에는 그 URL 을 기록하세요.</div></div>' +
      '<div class="kp-card kp-form">' +
      '<label>팀 이름</label><input id="kf_t" maxlength="60" placeholder="예: 충북 산악회 · 사파 4박5일" value="' + esc(d.t) + '">' +
      '<div class="kp-2"><div><label>날짜</label><input id="kf_d" type="date" value="' + esc(d.d) + '"></div>' +
      '<div><label>집결 시간</label><input id="kf_m" type="time" value="' + esc(d.m) + '"></div></div>' +
      '<label>여행지</label><select id="kf_x">' + opt + '</select>' +
      '<label>집결지 (지도에 그대로 검색됩니다)</label><input id="kf_a" maxlength="120" placeholder="예: 인천공항 T1 3층 출국장 F 카운터 앞" value="' + esc(d.a) + '">' +
      '<div class="kp-2"><div><label>인솔자 이름</label><input id="kf_g" maxlength="20" value="' + esc(d.g) + '"></div>' +
      '<div><label>인솔자 전화</label><input id="kf_p" inputmode="tel" maxlength="20" value="' + esc(d.p) + '"></div></div>' +
      '<label>비상 연락처</label><input id="kf_e" inputmode="tel" maxlength="20" value="' + esc(d.e) + '">' +
      '<label>오늘 일정 (한 줄에 하나, 시작은 09:30 처럼)</label><textarea id="kf_s" placeholder="07:30 인천공항 집결&#10;09:10 OZ729 인천 → 하노이">' + esc(d.s) + '</textarea>' +
      '<label>준비물 (쉼표로 구분)</label><input id="kf_k" maxlength="200" value="' + esc(d.k) + '">' +
      '<label>안내 메모 (선택)</label><input id="kf_n" maxlength="160" value="' + esc(d.n) + '">' +
      '<div class="kp-btns"><button type="button" class="kp-btn" data-kp="build">URL · QR 만들기</button>' +
      '<button type="button" class="kp-btn line" data-kp="preview">미리보기</button></div>' +
      '</div>' +
      '<div id="kfOut"></div>' +
      (saved.length ? '<div class="kp-card"><h2>📌 저장한 패스 <em>' + saved.length + '</em></h2>' + saved.map(function (s, i) {
        return '<div class="kp-saved"><div class="row"><b>' + esc(s.p.t || '패스') + '</b>' +
          '<button type="button" data-kp="saved-open" data-i="' + i + '">열기</button>' +
          '<button type="button" class="del" data-kp="saved-del" data-i="' + i + '">삭제</button></div></div>';
      }).join('') + '</div>' : '') +
      '<p class="kp-note">NFC 칩 안내 — NTAG213 은 144바이트까지만 담깁니다. 긴 URL 은 NTAG215(504B)·NTAG216(888B) 를 쓰고, NDEF “URL” 레코드로 기록하면 손님이 대는 순간 이 화면이 열립니다. QR 은 인쇄해 키링 카드에 붙여도 됩니다.</p>' +
      '</div>';
  }

  function readForm() {
    var g = function (id) { var el = $('#' + id); return el ? String(el.value || '').trim() : ''; };
    return {
      t: g('kf_t'), d: g('kf_d'), m: g('kf_m'), x: g('kf_x'), a: g('kf_a'), g: g('kf_g'), p: g('kf_p'),
      e: g('kf_e') || EMERGENCY, c: (dest(g('kf_x')) || {}).cur || '',
      s: g('kf_s').split('\n').map(function (x) { return x.trim(); }).filter(Boolean),
      k: g('kf_k').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
      n: g('kf_n')
    };
  }
  function buildOut(p) {
    var box = $('#kfOut');
    if (!box) return;
    var url = passUrl(p);
    var bytes = new Blob([url]).size;
    box.innerHTML = '<div class="kp-qrbox"><div id="kfQr"></div>' +
      '<div class="kp-url" id="kfUrl">' + esc(url) + '</div>' +
      '<div class="' + (bytes > 144 ? 'kp-warn' : 'kp-note') + '">URL 길이 ' + bytes + '바이트 · ' +
      (bytes > 144 ? 'NTAG213(144B)에는 넘칩니다. NTAG215/216 을 쓰세요.' : 'NTAG213(144B)에도 들어갑니다.') + '</div>' +
      '<div class="kp-btns"><button type="button" class="kp-btn" data-kp="copy-link" data-v="' + esc(url) + '">URL 복사</button>' +
      '<button type="button" class="kp-btn line" data-kp="png" data-v="' + esc(passId(p)) + '">QR PNG 저장</button></div>' +
      '<div class="kp-btns"><button type="button" class="kp-btn ghost" data-kp="save" >이 패스 저장</button>' +
      '<button type="button" class="kp-btn ghost" data-kp="open-now" data-v="' + esc(encodePass(p)) + '">지금 열어보기</button></div>' +
      '</div>';
    drawQR($('#kfQr'), url, 420);
  }
  function drawQR(where, text, px) {
    if (!where || typeof qrcode === 'undefined') return null;
    var qr = qrcode(0, 'M');
    qr.addData(text); qr.make();
    var n = qr.getModuleCount();
    var margin = 4;
    var size = px || 320;
    var cell = Math.max(2, Math.floor(size / (n + margin * 2)));
    var full = cell * (n + margin * 2);
    var cv = document.createElement('canvas');
    cv.width = cv.height = full;
    cv.setAttribute('data-size', String(full));
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, full, full);
    ctx.fillStyle = '#0D2E2C';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      if (qr.isDark(r, c)) ctx.fillRect((c + margin) * cell, (r + margin) * cell, cell, cell);
    }
    where.innerHTML = '';
    where.appendChild(cv);
    return cv;
  }
  function downloadQR(text, name) {
    var qr = qrcode(0, 'M');
    qr.addData(text); qr.make();
    var n = qr.getModuleCount(), margin = 4, cell = 16;
    var full = cell * (n + margin * 2);
    var cv = document.createElement('canvas');
    cv.width = cv.height = full;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, full, full);
    ctx.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect((c + margin) * cell, (r + margin) * cell, cell, cell);
    cv.toBlob(function (blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'keyring-pass-' + (name || 'pass') + '.png';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast('QR PNG 를 저장했습니다');
    }, 'image/png');
  }
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast('복사했습니다'); }, function () { fallbackCopy(txt); });
    } else fallbackCopy(txt);
  }
  function fallbackCopy(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('복사했습니다'); } catch (e) { toast('복사가 막혀 있어요. 길게 눌러 복사해 주세요.'); }
    ta.remove();
  }

  /* ---- 8. 이벤트 --------------------------------------------------------- */
  function openDemo(i) {
    var p = JSON.parse(JSON.stringify(DEMO[i] || DEMO[0]));
    if (!p.d) p.d = todayISO();
    openPass(p);
  }
  function openAdmin() { mount(adminHTML()); }

  function onRootClick(e) {
    var el = e.target.closest ? e.target.closest('[data-kp]') : null;
    if (!el) return;
    var act = el.getAttribute('data-kp');
    if (act === 'close') { close(); }
    else if (act === 'demo') { mount(pickerHTML()); }
    else if (act === 'admin') { openAdmin(); }
    else if (act === 'demo-open') { openDemo(Number(el.getAttribute('data-i')) || 0); }
    else if (act === 'saved-open') {
      var saved = stored('saved', []);
      var s = saved[Number(el.getAttribute('data-i'))];
      if (s && s.p) openPass(s.p);
    } else if (act === 'saved-del') {
      var arr = stored('saved', []);
      arr.splice(Number(el.getAttribute('data-i')), 1);
      store('saved', arr); mount(adminHTML());
    } else if (act === 'copy-place') {
      copyText(el.getAttribute('data-v') || '');
    } else if (act === 'copy-url') {
      var pass = decodePass(root.getAttribute('data-pass') || '');
      if (pass) copyText(passUrl(pass));
    } else if (act === 'qr') {
      var p2 = decodePass(root.getAttribute('data-pass') || '');
      if (!p2) return;
      var url = passUrl(p2);
      var box = document.createElement('div');
      box.innerHTML = '<div class="kp-qrbox"><div id="kfQrOne"></div><div class="kp-url">' + esc(url) + '</div>' +
        '<div class="kp-btns"><button type="button" class="kp-btn" data-kp="png2" data-v="' + esc(passId(p2)) + '">QR PNG 저장</button>' +
        '<button type="button" class="kp-btn line" data-kp="copy-link" data-v="' + esc(url) + '">URL 복사</button></div>' +
        '<p class="kp-note">키링 카드에 인쇄하거나 NFC 칩에 이 URL 을 기록하세요.</p></div>';
      var foot = $('.kp-foot', root);
      if (foot) { foot.innerHTML = ''; foot.appendChild(box); }
      drawQR($('#kfQrOne'), url, 380);
    } else if (act === 'png2') {
      var p3 = decodePass(root.getAttribute('data-pass') || '');
      if (p3) downloadQR(passUrl(p3), el.getAttribute('data-v'));
    } else if (act === 'copy-link') {
      copyText(el.getAttribute('data-v') || '');
    } else if (act === 'build') {
      var p = readForm();
      if (!p.t) { toast('팀 이름을 적어 주세요'); return; }
      if (!p.a) { toast('집결지를 적어 주세요'); return; }
      draft = p; store('draft', p);
      buildOut(p);
      var out = $('#kfOut'); if (out && out.scrollIntoView) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (act === 'preview') {
      var pp = readForm();
      if (!pp.t) { toast('팀 이름을 적어 주세요'); return; }
      openPass(pp);
    } else if (act === 'png') {
      var pq = readForm();
      if (!pq.t) { toast('먼저 URL·QR 만들기를 눌러 주세요'); return; }
      downloadQR(passUrl(pq), el.getAttribute('data-v'));
    } else if (act === 'save') {
      var ps = readForm();
      var list = stored('saved', []);
      list.unshift({ at: new Date().toISOString(), p: ps });
      store('saved', list.slice(0, 20));
      toast('패스를 저장했습니다');
      mount(adminHTML());
    } else if (act === 'open-now') {
      var pv = decodePass(el.getAttribute('data-v') || '');
      if (pv) openPass(pv);
    }
  }
  function onRootChange(e) {
    var c = e.target.closest ? e.target.closest('input[data-kpkit]') : null;
    if (!c) return;
    var pass = decodePass(root.getAttribute('data-pass') || '');
    if (!pass) return;
    var key = passId(pass) + '|' + (pass.d || '');
    var all = stored('chk', {});
    var st = all[key] || {};
    st[c.getAttribute('data-kpkit')] = c.checked;
    all[key] = st; store('chk', all);
    var row = c.closest('.kp-chk'); if (row) row.classList.toggle('done', c.checked);
  }

  /* ---- 9. 시작 ----------------------------------------------------------- */
  function open(raw) {
    if (raw === 'admin' || raw === 'new') { openAdmin(); return; }
    if (!raw || raw === 'demo' || raw === '1') { mount(pickerHTML()); return; }
    var p = decodePass(raw);
    if (p) { openPass(p); return; }
    var saved = stored('saved', []);
    for (var i = 0; i < saved.length; i++) if (saved[i] && saved[i].id === raw && saved[i].p) { openPass(saved[i].p); return; }
    mount(topBar() + '<div class="kp-wrap"><div class="kp-pick"><span class="tag">🔑 스마트 키링 패스</span>' +
      '<h1>패스를 찾지 못했습니다</h1><p>링크가 잘렸거나 오래된 주소일 수 있어요. 인솔자에게 새 링크를 받아 주세요.</p>' +
      '<button type="button" class="kp-item" data-kp="demo"><b>데모 패스 보기</b><small>사파 · 후쿠오카 예시 화면</small></button>' +
      '</div></div>');
  }

  /* 멤버스투어 푸터에 '스마트 키링 패스' 들어가는 길을 붙입니다 (없으면 조용히 넘어감) */
  function injectEntry() {
    if (document.getElementById('kpEntryLink')) return;
    var a = document.createElement('a');
    a.id = 'kpEntryLink';
    a.href = '#keyring=demo';
    a.textContent = '🔑 스마트 키링 패스 (NFC·QR)';
    a.style.cssText = 'color:#1F6B63;font-weight:700;font-size:11px;text-decoration:none;border-bottom:1px dotted #C6D2DE;padding-bottom:1px';
    var tries = 0;
    (function place() {
      var t = document.querySelector('#siteFooter .legal') || document.querySelector('.site-footer .legal');
      if (!t) { if (tries++ < 16) return setTimeout(place, 500); return; }
      var priv = t.querySelector('a[href*="privacy"]');
      if (priv && priv.parentNode === t) t.insertBefore(a, priv.nextSibling);
      else t.appendChild(a);
    })();
  }

  function boot() {
    document.addEventListener('click', function (e) {
      if (root && root.contains(e.target)) onRootClick(e);
    }, true);
    document.addEventListener('change', function (e) {
      if (root && root.contains(e.target)) onRootChange(e);
    }, true);
    window.addEventListener('hashchange', function () {
      /* 사이트 자체 라우터가 바꾸는 해시(#tours 등)는 건드리지 않고,
         #keyring=… 으로 들어온 경우에만 엽니다 */
      var h = location.hash.replace(/^#/, '');
      if (h.indexOf('keyring') !== 0) return;
      var seg = h.split('=');
      var r = seg.length > 1 ? decodeURIComponent(seg.slice(1).join('=')) : 'demo';
      if (root && (r === 'admin' || r === 'new') && root.getAttribute('data-kind') === 'admin') return;
      open(r);
    });
    var raw = readRaw();
    if (raw === null) {
      injectCSS();
      injectEntry();
      return;
    }
    open(raw);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.MTAKeyring = { open: open, demo: function () { mount(pickerHTML()); }, admin: openAdmin };
})();
