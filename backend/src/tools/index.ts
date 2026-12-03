// Gộp handler của mọi nhóm công cụ.
import type { ToolHandler } from './types';
import { handlers as bazi } from './bazi/api';
import { handlers as canxuong } from './canxuong/api';
import { handlers as congiap } from './congiap/api';
import { handlers as doisong } from './doisong/api';
import { handlers as gieoque } from './gieoque/api';
import { handlers as kinhdich } from './kinhdich/api';
import { handlers as phongthuy } from './phongthuy/api';
import { handlers as quaanh } from './quaanh/api';
import { handlers as tarot } from './tarot/api';
import { handlers as thansohoc } from './thansohoc/api';
import { handlers as tinhduyen } from './tinhduyen/api';
import { handlers as tuvi } from './tuvi/api';
import { handlers as vanhan } from './vanhan/api';
import { handlers as vanmenh } from './vanmenh/api';
import { handlers as xemngay } from './xemngay/api';
import { handlers as xemtuoi } from './xemtuoi/api';

export const HANDLERS: Record<string, ToolHandler> = {
  ...bazi,
  ...canxuong,
  ...congiap,
  ...doisong,
  ...gieoque,
  ...kinhdich,
  ...phongthuy,
  ...quaanh,
  ...tarot,
  ...thansohoc,
  ...tinhduyen,
  ...tuvi,
  ...vanhan,
  ...vanmenh,
  ...xemngay,
  ...xemtuoi,
};
