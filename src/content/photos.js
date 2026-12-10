/*
 * 课程里的实物照片，全部来自维基共享资源（Wikimedia Commons），已核对授权：CC0、公有领域、CC BY、CC BY-SA。
 * 图片缩小后放在 public/photos/，每张都标注作者、协议并链接回原页面。
 * 由脚本根据 Commons 的元数据生成；增删时请同步核对原页面的授权。
 */
export const PHOTOS = {
  '/parts/passive': [
    { img: "photos/res0805.jpg", cap: "0805 贴片电阻，丝印 822 就是 8.2kΩ", author: "oomlout", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:8.2_kiloohm_SMD_0805_resistor.jpg" },
    { img: "photos/mlcc.jpg", cap: "焊在板子上的贴片陶瓷电容（MLCC）", author: "Giovanna 27", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", page: "https://commons.wikimedia.org/wiki/File:Ceramic_capacitors_mounted_on_a_PCB.jpg" },
    { img: "photos/elec.jpg", cap: "铝电解电容：有极性，外壳上的色带一侧是负极", author: "Elcap", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:Electrolytic_capacitors-P1090328.JPG" },
    { img: "photos/tant.jpg", cap: "贴片钽电容：有极性，色带一端是正极", author: "oomlout", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:10_%C2%B5F_16V_SMD_1206_tantalum_capacitor.jpg" },
    { img: "photos/ind.jpg", cap: "贴片电感（旁边的火柴用来比大小）", author: "Filip Wahlberg", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:SMD_inductors_on_match.jpg" },
    { img: "photos/xtal.jpg", cap: "HC-49 封装的无源晶振", author: "Natrij / Omegatron", license: "CC BY-SA 3.0", licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/", page: "https://commons.wikimedia.org/wiki/File:Crystal_oscillator_4MHz.jpg" },
    { img: "photos/buzzer.jpg", cap: "压电蜂鸣片", author: "FDominec", license: "CC BY-SA 3.0", licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/", page: "https://commons.wikimedia.org/wiki/File:Electronic_component_piezo.jpg" },
    { img: "photos/polyfuse.jpg", cap: "自恢复保险丝（PPTC）", author: "Shaddack", license: "Public domain", licenseUrl: "", page: "https://commons.wikimedia.org/wiki/File:Photo-Polyswitch.jpg" },
  ],
  '/parts/semis': [
    { img: "photos/d4007.jpg", cap: "1N4007 整流二极管：有环的一端是负极", author: "Zxelt", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:Diode_1N4007.jpg" },
    { img: "photos/ss14.jpg", cap: "SS14 肖特基二极管（DO-214 贴片）", author: "oomlout", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:SS14_1A_DO-214_Schottky_diode.jpg" },
    { img: "photos/mosfet.jpg", cap: "不同封装的 MOS 管", author: "Mister rf", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:MOSFET_transistors.jpg" },
    { img: "photos/sot23.jpg", cap: "SOT-23：小三极管、小 MOS 管最常见的封装", author: "Leapfrog（荷兰语维基百科）", license: "Public domain", licenseUrl: "", page: "https://commons.wikimedia.org/wiki/File:SOT23.jpg" },
    { img: "photos/to220.jpg", cap: "TO-220：大电流器件常用，带散热片和安装孔", author: "John Dalton", license: "CC BY-SA 3.0", licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/", page: "https://commons.wikimedia.org/wiki/File:TO-220_Package_Four_Different_Projections.jpg" },
    { img: "photos/led5.jpg", cap: "5mm 直插 LED：长脚是正极", author: "oomlout", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:5_mm_Red_LED.jpg" },
    { img: "photos/ledsmd.jpg", cap: "贴片 LED 特写", author: "Unconventional2", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Surface_mount_LED_close_up_image.png" },
  ],
  '/circuit/mos-driver': [
    { img: "photos/relay.jpg", cap: "5V 单路继电器模块", author: "Suyash Dwivedi", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:SRD-05VDC-SL-C_5V_one-channel_relay_module.jpg" },
  ],
  '/pcb/footprint': [
    { img: "photos/pkgs.jpg", cap: "常见贴片封装放在一起比较（TSSOP、QFP、SO、SSOP、QFN）", author: "NobbiP", license: "CC BY-SA 3.0", licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/", page: "https://commons.wikimedia.org/wiki/File:TSSOP_RQFP_SO_SSOP_QFN.jpg" },
    { img: "photos/dipsoic.jpg", cap: "同一颗 NE555：直插（DIP）和贴片（SOIC）", author: "Swift.Hg", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:NE555_DIP_%26_SOIC.jpg" },
    { img: "photos/lqfp.jpg", cap: "LQFP 封装的 STM32", author: "Raimond Spekking", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:STMicroelectronics_STM32F303-4570.jpg" },
    { img: "photos/sot223.jpg", cap: "板子上的 SOT-223 封装 AMS1117", author: "Raimond Spekking", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Kodak_Pulse_Digital_Frame_W730_-_board_1_-_AMS1117-8522.jpg" },
    { img: "photos/d2pak.jpg", cap: "D2PAK 大功率贴片封装（旁边是火柴）", author: "CyrilB", license: "CC BY-SA 3.0", licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/", page: "https://commons.wikimedia.org/wiki/File:D2PAK.JPG" },
  ],
  '/power/ldo-dcdc': [
    { img: "photos/ams_nodemcu.jpg", cap: "开发板上的 AMS1117 稳压芯片", author: "Raimond Spekking", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Wemos_LoLin_NodeMCU_V3_-_AMS1117-2878.jpg" },
    { img: "photos/bucks.jpg", cap: "常见电源模块：LM2596 降压、MP1584 降压、SDB628 升压", author: "Matthew Berardi", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:LM2596_buck_converter_module,_MP1584_buck_converter_module,_and_SDB628_boost_converter_module.jpg" },
  ],
  '/power/battery': [
    { img: "photos/tp4056.jpg", cap: "TP4056 锂电池充电模块", author: "-stk", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:TP4056_board_P1089956.jpg" },
    { img: "photos/boost.jpg", cap: "升压模块", author: "Ogidya", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Voltage_Boost_Converters.jpg" },
    { img: "photos/cell18650.jpg", cap: "18650 和 21700 锂电池", author: "Sevenethics", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:18650_and_21700_lithium_ion_battery_cell.jpg" },
    { img: "photos/lipo.jpg", cap: "软包锂电池（聚合物锂电池）", author: "Tntflash", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:Lithium_Polymer_Batter.jpg" },
    { img: "photos/cr2032.jpg", cap: "CR2032 纽扣电池", author: "CatseyeTaku", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:AINEX_CR2032.jpg" },
  ],
  '/bus/usb': [
    { img: "photos/ch340.jpg", cap: "开发板上的 CH340G USB 转串口芯片", author: "Retired electrician", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:Noname_clone_of_Arduino_Uno_-_CH340G_USB_controller.jpg" },
    { img: "photos/cp2102.jpg", cap: "CP2102 USB 转串口芯片", author: "SparkFun Electronics", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Silicon_Labs_CP2102.png" },
  ],
  '/bus/can': [
    { img: "photos/canshield.jpg", cap: "CAN 总线扩展板", author: "Snewkirk7953", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:CAN-BUS_Shield.JPG" },
  ],
  '/bus/wireless': [
    { img: "photos/wroom.jpg", cap: "ESP32-WROOM-32 模组：屏蔽罩下面是芯片、Flash 和晶振", author: "Ubahnverleih", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:ESP32_Espressif_ESP-WROOM-32_Shielded.jpg" },
    { img: "photos/ra02.jpg", cap: "Ra-02 LoRa 模组", author: "VamosSandor", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Ra-02.png" },
  ],
  '/mcu/gpio': [
    { img: "photos/devkit.jpg", cap: "ESP32 开发板", author: "Ubahnverleih", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:ESP32_Espressif_ESP-WROOM-32_Dev_Board.jpg" },
    { img: "photos/bluepill.jpg", cap: "STM32F103 开发板（俗称\"蓝色药丸\"）", author: "Avandalen", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Blue_Pill.jpg" },
  ],
  '/parts/sensors': [
    { img: "photos/dht11.jpg", cap: "DHT11 温湿度传感器", author: "Edwiyanto", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Dht11.jpg" },
    { img: "photos/ds18b20.jpg", cap: "防水封装的 DS18B20 温度探头", author: "Leonardo Postay", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Sensor_DS18B20.jpg" },
    { img: "photos/mpu6050.jpg", cap: "GY-521 模块（MPU6050 加速度计 + 陀螺仪）", author: "Nevit Dilmen", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:GY-521_MPU-6050_Module_3_Axis_Gyroscope_%2B_Accelerometer_0487.jpg" },
    { img: "photos/hcsr04.jpg", cap: "HC-SR04 超声波测距模块", author: "Suyash Dwivedi", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:HC_SR04_Ultrasonic_Module.jpg" },
  ],
  '/parts/motors': [
    { img: "photos/sg90.jpg", cap: "SG90 舵机", author: "Suyash Dwivedi", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Tower_Pro_SG90_micro_servo_motor.jpg" },
    { img: "photos/nema17.jpg", cap: "42 步进电机（NEMA 17）", author: "oomlout", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:Nema_17_Stepper_Motor.jpg" },
    { img: "photos/tb6612.jpg", cap: "TB6612FNG 直流电机驱动模块", author: "Krishnav25", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:TB6612FNG.jpg" },
    { img: "photos/a4988.jpg", cap: "A4988 步进电机驱动模块", author: "Kushagra Keshari", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:A4988_stepper_motor_driver.jpg" },
    { img: "photos/drv8825.jpg", cap: "DRV8825 步进电机驱动模块", author: "Ogoorcs", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:DRV8825_stepper_motor_controller_carrier.jpg" },
  ],
  '/parts/display': [
    { img: "photos/ili9341.jpg", cap: "ILI9341 驱动的 SPI 彩屏（插在一块开发板上）", author: "SergeMoutou", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Nexys3_ILI9341.jpg" },
  ],
  '/parts/storage': [
    { img: "photos/at24.jpg", cap: "24C02 EEPROM（SOIC-8 贴片）", author: "cole8888", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:24C02_Package.jpg" },
    { img: "photos/microsd.jpg", cap: "SD 卡、microSD 卡和一枚硬币比大小", author: "Nashucks", license: "CC0", licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:Size_comparison_of_SD_card,_microSD_card,_and_dime.jpg" },
  ],
  '/debug/multimeter': [
    { img: "photos/ut61d.jpg", cap: "数字万用表（UT61D）", author: "Anselm Schüler", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:UT61D_digital_multimeter_front.jpg" },
  ],
  '/debug/logic-analyzer': [
    { img: "photos/saleae.jpg", cap: "Saleae Logic 8 逻辑分析仪", author: "Myself248", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:Saleae_Logic8_IMG_2876.jpg" },
  ],
};
